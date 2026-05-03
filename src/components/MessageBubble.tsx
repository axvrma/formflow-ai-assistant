/** @jsxImportSource @emotion/react */
import React from 'react';
import type { ChatMessage, AIAction } from '../types';
import {
  messageBubbleStyles,
  actionBadgeStyles,
  timestampStyles,
} from './styles';
import { CheckIcon, EditIcon, NavigateIcon, TableIcon } from './Icons';

interface MessageBubbleProps {
  message: ChatMessage;
  showTimestamp?: boolean;
}

function getActionIcon(action: AIAction): React.ReactNode {
  switch (action.type) {
    case 'SET_FIELD':
    case 'SET_MULTIPLE_FIELDS':
      return <EditIcon />;
    case 'NAVIGATE_TAB':
      return <NavigateIcon />;
    case 'ADD_TABLE_ROW':
    case 'UPDATE_TABLE_ROW':
      return <TableIcon />;
    default:
      return <CheckIcon />;
  }
}

function getActionLabel(action: AIAction): string {
  switch (action.type) {
    case 'SET_FIELD':
      return `Set ${action.field}`;
    case 'SET_MULTIPLE_FIELDS':
      return `Set ${Object.keys(action.fields).length} fields`;
    case 'NAVIGATE_TAB':
      return `Navigate to ${action.path.join(' → ')}`;
    case 'ADD_TABLE_ROW':
      return `Add row to ${action.table}`;
    case 'UPDATE_TABLE_ROW':
      return `Update row in ${action.table}`;
    case 'CLARIFY':
    case 'INFO':
      return '';
    default:
      return 'Action';
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  showTimestamp = false,
}) => {
  const isUser = message.role === 'user';
  const displayableActions = message.actions?.filter(
    (a) => a.type !== 'CLARIFY' && a.type !== 'INFO'
  );

  return (
    <div css={messageBubbleStyles(isUser)}>
      <div>{message.content}</div>
      
      {displayableActions && displayableActions.length > 0 && (
        <div>
          {displayableActions.map((action, index) => {
            const label = getActionLabel(action);
            if (!label) return null;
            
            return (
              <span key={index} css={actionBadgeStyles}>
                {getActionIcon(action)}
                {label}
              </span>
            );
          })}
        </div>
      )}
      
      {showTimestamp && (
        <div css={timestampStyles}>{formatTime(message.timestamp)}</div>
      )}
    </div>
  );
};
