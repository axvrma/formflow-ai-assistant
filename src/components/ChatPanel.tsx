/** @jsxImportSource @emotion/react */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAIAssistant } from '../context/AIAssistantProvider';
import { MessageBubble } from './MessageBubble';
import {
  chatPanelStyles,
  chatHeaderStyles,
  messageListStyles,
  inputContainerStyles,
  textInputStyles,
  sendButtonStyles,
  loadingDotsStyles,
  emptyStateStyles,
  errorBannerStyles,
} from './styles';
import { CloseIcon, SendIcon, TrashIcon, SparklesIcon, MinimizeIcon } from './Icons';

interface ChatPanelProps {
  onClose: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ onClose }) => {
  const {
    messages,
    isLoading,
    sendMessage,
    clearHistory,
    error,
    clearError,
  } = useAIAssistant();

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      
      const trimmedInput = inputValue.trim();
      if (!trimmedInput || isLoading) return;

      setInputValue('');
      await sendMessage(trimmedInput);
    },
    [inputValue, isLoading, sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputValue(e.target.value);
      
      const textarea = e.target;
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
    },
    []
  );

  const handleClearHistory = useCallback(() => {
    if (messages.length > 0) {
      clearHistory();
    }
  }, [messages.length, clearHistory]);

  return (
    <div css={chatPanelStyles}>
      <div css={chatHeaderStyles}>
        <h3>AI Assistant</h3>
        <div className="header-actions">
          <button
            onClick={handleClearHistory}
            title="Clear chat history"
            disabled={messages.length === 0}
          >
            <TrashIcon />
          </button>
          <button onClick={onClose} title="Minimize">
            <MinimizeIcon />
          </button>
          <button onClick={onClose} title="Close">
            <CloseIcon />
          </button>
        </div>
      </div>

      {error && (
        <div css={errorBannerStyles}>
          <span>{error.message}</span>
          <button onClick={clearError}>
            <CloseIcon style={{ width: 16, height: 16 }} />
          </button>
        </div>
      )}

      <div css={messageListStyles}>
        {messages.length === 0 ? (
          <div css={emptyStateStyles}>
            <SparklesIcon />
            <h4>How can I help you?</h4>
            <p>
              Describe what you want to do in natural language. For example:
              <br />
              <em>"I'm building a sea shipment with FCL cargo"</em>
              <br />
              <em>"Add a 40HC container with number MSKU1234567"</em>
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                showTimestamp={true}
              />
            ))}
            
            {isLoading && (
              <div css={loadingDotsStyles}>
                <span />
                <span />
                <span />
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} css={inputContainerStyles}>
        <textarea
          ref={inputRef}
          css={textInputStyles}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your request..."
          disabled={isLoading}
          rows={1}
        />
        <button
          type="submit"
          css={sendButtonStyles}
          disabled={!inputValue.trim() || isLoading}
          title="Send message"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
};
