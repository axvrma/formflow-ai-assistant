// Components
export { AIAssistantWidget } from './components/AIAssistantWidget';
export { ChatPanel } from './components/ChatPanel';
export { MessageBubble } from './components/MessageBubble';

// Context and Hooks
export { AIAssistantProvider, useAIAssistant } from './context/AIAssistantProvider';
export { useOpenAIAPI, useOpenAIAPI as useClaudeAPI } from './hooks/useOpenAIAPI';
export { useActionExecutor } from './hooks/useActionExecutor';

// AI Utilities
export { buildSystemPrompt, buildUserMessageWithContext } from './ai/buildSystemPrompt';
export { parseAIResponse, AIResponseParseError, createFallbackResponse } from './ai/parseResponse';
export { aiResponseSchema } from './ai/actionSchema';

// Validation
export { validateConfig, isValidConfig, formatValidationErrors } from './utils/validateConfig';

// UI Library Adapters
export { defaultUIAdapter } from './ui-libs';

// Types
export type {
  // Config types
  AIAssistantConfig,
  FieldConfig,
  FieldOption,
  TabConfig,
  TableConfig,
  ConversationExample,
  
  // Action types
  AIAction,
  SetFieldAction,
  SetMultipleFieldsAction,
  NavigateTabAction,
  AddTableRowAction,
  UpdateTableRowAction,
  ClarifyAction,
  InfoAction,
  AIResponse,
  
  // Chat types
  ChatMessage,
  
  // Integration types
  TabNavigator,
  TableHandler,
  UIAdapterConfig,
  AIAssistantProviderProps,
  AIAssistantContextValue,
} from './types';

export type { ValidationError } from './utils/validateConfig';
