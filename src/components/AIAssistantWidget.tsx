/** @jsxImportSource @emotion/react */
import React from 'react';
import { useAIAssistant } from '../context/AIAssistantProvider';
import { ChatPanel } from './ChatPanel';
import { widgetContainerStyles, floatingButtonStyles } from './styles';
import { ChatIcon, CloseIcon } from './Icons';

interface AIAssistantWidgetProps {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
}

export const AIAssistantWidget: React.FC<AIAssistantWidgetProps> = ({
  position = 'bottom-right',
}) => {
  const { isOpen, toggleOpen, setIsOpen } = useAIAssistant();

  return (
    <div css={widgetContainerStyles(position)}>
      {isOpen && <ChatPanel onClose={() => setIsOpen(false)} />}
      
      <button
        css={floatingButtonStyles}
        onClick={toggleOpen}
        aria-label={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </button>
    </div>
  );
};
