import type { UseFormReturn } from 'react-hook-form';

/**
 * Option for dropdown fields with natural language aliases
 */
export interface FieldOption {
  /** The actual value stored in the form */
  value: string;
  /** Display label (optional, defaults to value) */
  label?: string;
  /** Natural language aliases that map to this value */
  aliases?: string[];
  /** Conditional availability based on other field values */
  availableWhen?: Record<string, string | string[]>;
}

/**
 * Configuration for a single form field
 */
export interface FieldConfig {
  /** Path to the field in react-hook-form (e.g., 'carrierDetails.origin') */
  formPath: string;
  /** Human-readable label for the field */
  label: string;
  /** Field type */
  type: 'text' | 'number' | 'dropdown' | 'async-dropdown' | 'date' | 'datetime' | 'checkbox' | 'radio';
  /** Description to help AI understand the field's purpose */
  description?: string;
  /** Available options for dropdown/radio fields */
  options?: FieldOption[];
  /** Field this depends on (for conditional visibility/options) */
  dependsOn?: string;
  /** Default value for the field */
  default?: unknown;
  /** Whether this field is required */
  required?: boolean;
}

/**
 * Configuration for a tab in the navigation
 */
export interface TabConfig {
  /** Unique identifier for the tab */
  id: string;
  /** Display label for the tab */
  label: string;
  /** Natural language aliases for navigation */
  aliases?: string[];
}

/**
 * Configuration for a table (e.g., containers, packages)
 */
export interface TableConfig {
  /** Tab path to navigate to before interacting with this table */
  tabPath: string[];
  /** Fields available in each table row */
  fields: Record<string, FieldConfig>;
  /** Description to help AI understand the table's purpose */
  description?: string;
}

/**
 * Example conversation for few-shot prompting
 */
export interface ConversationExample {
  /** User's natural language input */
  user: string;
  /** Expected actions to perform */
  actions: AIAction[];
  /** Optional: AI's response message */
  assistantMessage?: string;
}

/**
 * Main configuration interface for the AI Assistant
 */
export interface AIAssistantConfig {
  /** Unique identifier for this app (e.g., 'shipment', 'consolidation') */
  appType: string;
  /** Description of what this app does (shown to AI for context) */
  appDescription: string;
  /** All form fields the AI can interact with */
  fields: Record<string, FieldConfig>;
  /** Tab navigation structure */
  tabs: {
    /** Main/top-level tabs */
    main: TabConfig[];
    /** Nested tabs within main tabs */
    nested?: Record<string, TabConfig[]>;
  };
  /** Tables where AI can add/edit rows */
  tables?: Record<string, TableConfig>;
  /** Example conversations for better AI accuracy */
  examples?: ConversationExample[];
}

/**
 * Action to set a single field value
 */
export interface SetFieldAction {
  type: 'SET_FIELD';
  /** Field key from the config */
  field: string;
  /** Value to set */
  value: unknown;
}

/**
 * Action to set multiple field values at once
 */
export interface SetMultipleFieldsAction {
  type: 'SET_MULTIPLE_FIELDS';
  /** Map of field keys to values */
  fields: Record<string, unknown>;
}

/**
 * Action to navigate to a tab
 */
export interface NavigateTabAction {
  type: 'NAVIGATE_TAB';
  /** Path of tab IDs to navigate (e.g., ['cargo', 'containers']) */
  path: string[];
}

/**
 * Action to add a row to a table
 */
export interface AddTableRowAction {
  type: 'ADD_TABLE_ROW';
  /** Table key from the config */
  table: string;
  /** Data for the new row */
  data: Record<string, unknown>;
}

/**
 * Action to update an existing table row
 */
export interface UpdateTableRowAction {
  type: 'UPDATE_TABLE_ROW';
  /** Table key from the config */
  table: string;
  /** Index of the row to update */
  rowIndex: number;
  /** Data to update */
  data: Record<string, unknown>;
}

/**
 * Action when AI needs clarification from the user
 */
export interface ClarifyAction {
  type: 'CLARIFY';
  /** Message asking for clarification */
  message: string;
}

/**
 * Action to show information without modifying form
 */
export interface InfoAction {
  type: 'INFO';
  /** Informational message */
  message: string;
}

/**
 * Union type of all possible AI actions
 */
export type AIAction =
  | SetFieldAction
  | SetMultipleFieldsAction
  | NavigateTabAction
  | AddTableRowAction
  | UpdateTableRowAction
  | ClarifyAction
  | InfoAction;

/**
 * Response from the AI
 */
export interface AIResponse {
  /** Friendly message to display to the user */
  message: string;
  /** Actions to execute */
  actions: AIAction[];
}

/**
 * Chat message in the conversation history
 */
export interface ChatMessage {
  /** Unique message ID */
  id: string;
  /** Message role */
  role: 'user' | 'assistant' | 'system';
  /** Message content */
  content: string;
  /** Actions performed (for assistant messages) */
  actions?: AIAction[];
  /** Timestamp */
  timestamp: Date;
  /** Whether actions were executed successfully */
  actionsExecuted?: boolean;
}

/**
 * Tab navigator interface provided by host app
 */
export interface TabNavigator {
  /** Currently selected tab ID */
  currentTab: string;
  /** Function to change the selected tab */
  setTab: (tabId: string) => void;
  /** Nested tab navigators for tabs with sub-tabs */
  nestedTabNavigators?: Record<string, {
    currentTab?: string;
    setTab: (tabId: string) => void;
  }>;
}

/**
 * Table handler interface for a single table
 */
export interface TableHandler {
  /** Append a new row to the table */
  append: (data: Record<string, unknown>) => void;
  /** Update an existing row */
  update?: (index: number, data: Record<string, unknown>) => void;
  /** Remove a row */
  remove?: (index: number) => void;
  /** Get current row count */
  getRowCount?: () => number;
}

/**
 * Declarative UI-library adapter used for UI interactions that cannot be handled
 * by directly writing to react-hook-form state.
 */
export interface UIAdapterConfig {
  asyncDropdown?: {
    /** Find the dropdown trigger for a field */
    getTrigger: (field: FieldConfig, formPath: string) => HTMLElement | null;
    /** Find the currently open dropdown popover/listbox */
    getPopover: () => HTMLElement | null;
    /** Find the search input within the dropdown popover */
    getSearchInput: (popover: HTMLElement) => HTMLInputElement | null;
    /** Return selectable dropdown options from the popover */
    getOptions: (popover: HTMLElement) => HTMLElement[];
    /** Wait after opening the dropdown */
    openWaitMs?: number;
    /** Wait after entering the search text */
    searchWaitMs?: number;
    /** Wait after selecting an option */
    afterSelectWaitMs?: number;
  };
}

/**
 * Props for the AIAssistantProvider component
 */
export interface AIAssistantProviderProps {
  /** App configuration defining fields, tabs, and tables */
  config: AIAssistantConfig;
  /** react-hook-form methods */
  formMethods: UseFormReturn<Record<string, unknown>>;
  /** Tab navigation handlers */
  tabNavigator: TabNavigator;
  /** Table manipulation handlers */
  tableHandlers?: Record<string, TableHandler>;
  /** UI library adapter for DOM-backed controls such as async dropdowns */
  uiAdapter?: UIAdapterConfig;
  /** OpenAI API key */
  openAIApiKey?: string;
  /** Gemini API key */
  geminiApiKey?: string;
  /** Deprecated alias for backward compatibility */
  claudeApiKey?: string;
  /** AI provider to use */
  provider?: 'openai' | 'gemini';
  /** Override the provider model name */
  model?: string;
  /** Widget position on screen */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /** Custom system prompt additions */
  additionalSystemPrompt?: string;
  /** Callback when an action is executed */
  onActionExecuted?: (action: AIAction, success: boolean) => void;
  /** Callback when an error occurs */
  onError?: (error: Error) => void;
  /** Children components */
  children: React.ReactNode;
}

/**
 * Context value exposed by AIAssistantProvider
 */
export interface AIAssistantContextValue {
  /** Current configuration */
  config: AIAssistantConfig;
  /** Chat message history */
  messages: ChatMessage[];
  /** Whether AI is currently processing */
  isLoading: boolean;
  /** Send a message to the AI */
  sendMessage: (message: string) => Promise<void>;
  /** Clear chat history */
  clearHistory: () => void;
  /** Whether the chat panel is open */
  isOpen: boolean;
  /** Toggle chat panel visibility */
  toggleOpen: () => void;
  /** Set chat panel visibility */
  setIsOpen: (open: boolean) => void;
  /** Last error that occurred */
  error: Error | null;
  /** Clear the error */
  clearError: () => void;
}
