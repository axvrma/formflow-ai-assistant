import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';
import type {
  AIAssistantContextValue,
  AIAssistantProviderProps,
  ChatMessage,
} from '../types';
import { useOpenAIAPI } from '../hooks/useOpenAIAPI';
import { useActionExecutor } from '../hooks/useActionExecutor';
import { buildSystemPrompt, buildUserMessageWithContext } from '../ai/buildSystemPrompt';

const AIAssistantContext = createContext<AIAssistantContextValue | null>(null);

function generateMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function AIAssistantProvider({
  config,
  formMethods,
  tabNavigator,
  tableHandlers,
  uiAdapter,
  openAIApiKey,
  geminiApiKey,
  claudeApiKey,
  provider,
  model,
  additionalSystemPrompt,
  onActionExecuted,
  onError,
  children,
}: AIAssistantProviderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const systemPrompt = useMemo(
    () => buildSystemPrompt(config, additionalSystemPrompt),
    [config, additionalSystemPrompt]
  );

  const {
    sendMessage: sendToOpenAI,
    isLoading,
    error: apiError,
    clearError: clearApiError,
    abortRequest,
  } = useOpenAIAPI({
    apiKey: geminiApiKey || openAIApiKey || claudeApiKey || '',
    systemPrompt,
    provider: provider || (geminiApiKey ? 'gemini' : 'openai'),
    model,
    onError: (err) => {
      setError(err);
      onError?.(err);
    },
  });

  const { executeActions } = useActionExecutor({
    config,
    formMethods,
    tabNavigator,
    tableHandlers,
    uiAdapter,
    onActionExecuted,
  });

  const sendMessage = useCallback(
    async (userInput: string) => {
      if (!userInput.trim()) return;

      const userMessage: ChatMessage = {
        id: generateMessageId(),
        role: 'user',
        content: userInput,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      try {
        const currentValues = formMethods.getValues();
        const contextualMessage = buildUserMessageWithContext(
          userInput,
          currentValues,
          tabNavigator.currentTab
        );

        const response = await sendToOpenAI(contextualMessage, messages);

        let actionsExecuted = false;
        if (response.actions.length > 0) {
          const hasRealActions = response.actions.some(
            (a) => a.type !== 'CLARIFY' && a.type !== 'INFO'
          );

          if (hasRealActions) {
            const result = await executeActions(response.actions);
            actionsExecuted = result.success;

            if (!result.success && result.errors.length > 0) {
              console.warn('Some actions failed:', result.errors);
            }
          } else {
            actionsExecuted = true;
          }
        }

        const assistantMessage: ChatMessage = {
          id: generateMessageId(),
          role: 'assistant',
          content: response.message,
          actions: response.actions,
          timestamp: new Date(),
          actionsExecuted,
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        onError?.(error);

        const errorMessage: ChatMessage = {
          id: generateMessageId(),
          role: 'assistant',
          content: `Sorry, I encountered an error: ${error.message}`,
          timestamp: new Date(),
          actionsExecuted: false,
        };

        setMessages((prev) => [...prev, errorMessage]);
      }
    },
    [
      formMethods,
      tabNavigator.currentTab,
      messages,
      sendToOpenAI,
      executeActions,
      onError,
    ]
  );

  const clearHistory = useCallback(() => {
    setMessages([]);
    abortRequest();
  }, [abortRequest]);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    clearApiError();
  }, [clearApiError]);

  const contextValue = useMemo<AIAssistantContextValue>(
    () => ({
      config,
      messages,
      isLoading,
      sendMessage,
      clearHistory,
      isOpen,
      toggleOpen,
      setIsOpen,
      error: error || apiError,
      clearError,
    }),
    [
      config,
      messages,
      isLoading,
      sendMessage,
      clearHistory,
      isOpen,
      toggleOpen,
      error,
      apiError,
      clearError,
    ]
  );

  return (
    <AIAssistantContext.Provider value={contextValue}>
      {children}
    </AIAssistantContext.Provider>
  );
}

export function useAIAssistant(): AIAssistantContextValue {
  const context = useContext(AIAssistantContext);
  if (!context) {
    throw new Error('useAIAssistant must be used within an AIAssistantProvider');
  }
  return context;
}

export { AIAssistantContext };
