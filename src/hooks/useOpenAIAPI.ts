import { useState, useCallback, useRef } from 'react';
import OpenAI from 'openai';
import type { AIResponse, ChatMessage } from '../types';
import { parseAIResponse, createFallbackResponse } from '../ai/parseResponse';

interface UseOpenAIAPIOptions {
  apiKey: string;
  systemPrompt: string;
  provider?: 'openai' | 'gemini';
  model?: string;
  maxOutputTokens?: number;
  onError?: (error: Error) => void;
}

interface UseOpenAIAPIReturn {
  sendMessage: (
    userMessage: string,
    conversationHistory: ChatMessage[]
  ) => Promise<AIResponse>;
  isLoading: boolean;
  error: Error | null;
  clearError: () => void;
  abortRequest: () => void;
}

function getOutputText(response: unknown): string {
  if (
    response &&
    typeof response === 'object' &&
    'output_text' in response &&
    typeof (response as { output_text?: unknown }).output_text === 'string'
  ) {
    return (response as { output_text: string }).output_text;
  }

  throw new Error('No text content in response');
}

function getGeminiOutputText(response: unknown): string {
  const candidate = (response as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  })?.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? '').join('');

  if (text) {
    return text;
  }

  throw new Error('No text content in Gemini response');
}

export function useOpenAIAPI({
  apiKey,
  systemPrompt,
  provider = 'openai',
  model,
  maxOutputTokens = 4096,
  onError,
}: UseOpenAIAPIOptions): UseOpenAIAPIReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const clientRef = useRef<OpenAI | null>(null);

  const getClient = useCallback(() => {
    if (!clientRef.current) {
      clientRef.current = new OpenAI({
        apiKey,
        dangerouslyAllowBrowser: true,
      });
    }
    return clientRef.current;
  }, [apiKey]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const abortRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const sendMessage = useCallback(
    async (
      userMessage: string,
      conversationHistory: ChatMessage[]
    ): Promise<AIResponse> => {
      if (!apiKey) {
        const error = new Error(`Missing ${provider === 'gemini' ? 'Gemini' : 'OpenAI'} API key`);
        setError(error);
        onError?.(error);
        return {
          message: `Sorry, I encountered an error: ${error.message}. Please try again.`,
          actions: [],
        };
      }

      setIsLoading(true);
      setError(null);
      abortControllerRef.current = new AbortController();

      try {
        let rawResponse = '';

        if (provider === 'gemini') {
          const geminiModel = model || 'gemini-flash-latest';
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-goog-api-key': apiKey,
              },
              body: JSON.stringify({
                systemInstruction: {
                  parts: [{ text: systemPrompt }],
                },
                contents: [
                  ...conversationHistory
                    .filter((msg) => msg.role !== 'system')
                    .map((msg) => ({
                      role: msg.role === 'assistant' ? 'model' : 'user',
                      parts: [{ text: msg.content }],
                    })),
                  {
                    role: 'user',
                    parts: [{ text: userMessage }],
                  },
                ],
                generationConfig: {
                  maxOutputTokens,
                  responseMimeType: 'application/json',
                },
              }),
              signal: abortControllerRef.current.signal,
            }
          );

          if (!response.ok) {
            const message = await response.text();
            throw new Error(`Gemini API error ${response.status}: ${message}`);
          }

          rawResponse = getGeminiOutputText(await response.json());
        } else {
          const client = getClient();
          const openAIModel = model || 'gpt-4.1-mini';

          const input = [
            {
              role: 'system' as const,
              content: [{ type: 'input_text' as const, text: systemPrompt }],
            },
            ...conversationHistory
              .filter((msg) => msg.role !== 'system')
              .map((msg) => ({
                role: msg.role,
                content: [{ type: 'input_text' as const, text: msg.content }],
              })),
            {
              role: 'user' as const,
              content: [{ type: 'input_text' as const, text: userMessage }],
            },
          ];

          const response = await client.responses.create({
            model: openAIModel,
            input,
            max_output_tokens: maxOutputTokens,
            text: {
              format: {
                type: 'json_object',
              },
            },
          }, {
            signal: abortControllerRef.current.signal,
          });

          rawResponse = getOutputText(response);
        }

        try {
          return parseAIResponse(rawResponse);
        } catch (parseError) {
          console.warn('Failed to parse AI response, using fallback:', parseError);
          return createFallbackResponse(
            parseError instanceof Error ? parseError : new Error('Parse error'),
            rawResponse
          );
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');

        if (error.name === 'AbortError') {
          return {
            message: 'Request was cancelled.',
            actions: [],
          };
        }

        setError(error);
        onError?.(error);

        return {
          message: `Sorry, I encountered an error: ${error.message}. Please try again.`,
          actions: [],
        };
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [apiKey, getClient, systemPrompt, provider, model, maxOutputTokens, onError]
  );

  return {
    sendMessage,
    isLoading,
    error,
    clearError,
    abortRequest,
  };
}
