import { css, keyframes } from '@emotion/react';

export const colors = {
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
  primaryLight: '#dbeafe',
  background: '#ffffff',
  backgroundSecondary: '#f8fafc',
  border: '#e2e8f0',
  text: '#1e293b',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  success: '#10b981',
  error: '#ef4444',
  userBubble: '#2563eb',
  userBubbleText: '#ffffff',
  assistantBubble: '#f1f5f9',
  assistantBubbleText: '#1e293b',
};

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
};

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
`;

const bounce = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
`;

export const widgetContainerStyles = (position: string) => css`
  position: fixed;
  z-index: 9999;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  
  ${position === 'bottom-right' && css`
    bottom: 24px;
    right: 24px;
  `}
  
  ${position === 'bottom-left' && css`
    bottom: 24px;
    left: 24px;
  `}
  
  ${position === 'top-right' && css`
    top: 24px;
    right: 24px;
  `}
  
  ${position === 'top-left' && css`
    top: 24px;
    left: 24px;
  `}
`;

export const floatingButtonStyles = css`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${colors.primary};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${shadows.lg};
  transition: all 0.2s ease;
  
  &:hover {
    background: ${colors.primaryHover};
    transform: scale(1.05);
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  svg {
    width: 24px;
    height: 24px;
    color: white;
  }
`;

export const chatPanelStyles = css`
  position: absolute;
  bottom: 70px;
  right: 0;
  width: 380px;
  max-width: calc(100vw - 48px);
  height: 500px;
  max-height: calc(100vh - 120px);
  background: ${colors.background};
  border-radius: 16px;
  box-shadow: ${shadows.xl};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ${fadeIn} 0.2s ease;
`;

export const chatHeaderStyles = css`
  padding: 16px;
  background: ${colors.primary};
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }
  
  .header-actions {
    display: flex;
    gap: 8px;
  }
  
  button {
    background: transparent;
    border: none;
    color: white;
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.8;
    transition: opacity 0.2s;
    
    &:hover {
      opacity: 1;
    }
    
    svg {
      width: 20px;
      height: 20px;
    }
  }
`;

export const messageListStyles = css`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: ${colors.backgroundSecondary};
`;

export const messageBubbleStyles = (isUser: boolean) => css`
  max-width: 85%;
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;
  
  ${isUser
    ? css`
        align-self: flex-end;
        background: ${colors.userBubble};
        color: ${colors.userBubbleText};
        border-bottom-right-radius: 4px;
      `
    : css`
        align-self: flex-start;
        background: ${colors.assistantBubble};
        color: ${colors.assistantBubbleText};
        border-bottom-left-radius: 4px;
      `}
`;

export const actionBadgeStyles = css`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  margin-top: 8px;
  margin-right: 4px;
  background: ${colors.primaryLight};
  color: ${colors.primary};
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  
  svg {
    width: 12px;
    height: 12px;
  }
`;

export const inputContainerStyles = css`
  padding: 12px 16px;
  border-top: 1px solid ${colors.border};
  background: ${colors.background};
  display: flex;
  gap: 8px;
  align-items: flex-end;
`;

export const textInputStyles = css`
  flex: 1;
  padding: 10px 14px;
  border: 1px solid ${colors.border};
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  resize: none;
  max-height: 100px;
  font-family: inherit;
  
  &:focus {
    border-color: ${colors.primary};
    box-shadow: 0 0 0 2px ${colors.primaryLight};
  }
  
  &::placeholder {
    color: ${colors.textMuted};
  }
  
  &:disabled {
    background: ${colors.backgroundSecondary};
    cursor: not-allowed;
  }
`;

export const sendButtonStyles = css`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${colors.primary};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
  
  &:hover:not(:disabled) {
    background: ${colors.primaryHover};
  }
  
  &:disabled {
    background: ${colors.textMuted};
    cursor: not-allowed;
  }
  
  svg {
    width: 18px;
    height: 18px;
    color: white;
  }
`;

export const loadingDotsStyles = css`
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  
  span {
    width: 8px;
    height: 8px;
    background: ${colors.textMuted};
    border-radius: 50%;
    animation: ${bounce} 1s infinite;
    
    &:nth-of-type(2) {
      animation-delay: 0.1s;
    }
    
    &:nth-of-type(3) {
      animation-delay: 0.2s;
    }
  }
`;

export const emptyStateStyles = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  text-align: center;
  color: ${colors.textSecondary};
  
  svg {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }
  
  h4 {
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 600;
    color: ${colors.text};
  }
  
  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
  }
`;

export const errorBannerStyles = css`
  padding: 8px 12px;
  background: #fef2f2;
  border-bottom: 1px solid #fecaca;
  color: ${colors.error};
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  button {
    background: transparent;
    border: none;
    color: ${colors.error};
    cursor: pointer;
    padding: 2px;
    
    &:hover {
      opacity: 0.7;
    }
  }
`;

export const timestampStyles = css`
  font-size: 11px;
  color: ${colors.textMuted};
  margin-top: 4px;
  text-align: right;
`;
