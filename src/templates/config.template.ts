/**
 * AI Assistant Configuration Template
 * 
 * This file serves as a starting point for configuring the AI Assistant
 * for your application. Copy this file to your project and customize it
 * according to your form structure.
 * 
 * Usage:
 * 1. Copy this file to: src/ai-assistant/config.ts
 * 2. Replace the placeholder values with your actual field definitions
 * 3. Import and use with AIAssistantProvider
 * 
 * @example
 * import { aiConfig } from './ai-assistant/config';
 * 
 * <AIAssistantProvider
 *   config={aiConfig}
 *   formMethods={formMethods}
 *   tabNavigator={tabNavigator}
 *   openAIApiKey={apiKey}
 * >
 *   ...
 * </AIAssistantProvider>
 */

import type { AIAssistantConfig } from 'formflow-ai-assistant';

export const aiConfig: AIAssistantConfig = {
  // ============================================================================
  // APP IDENTIFICATION
  // ============================================================================
  
  /**
   * Unique identifier for this application.
   * Used internally and in logs.
   * Examples: 'shipment', 'consolidation', 'booking', 'invoice'
   */
  appType: 'your-app-name',
  
  /**
   * Human-readable description of what this app does.
   * This is included in the AI's system prompt to provide context.
   * Be specific about the domain and purpose.
   */
  appDescription: 'Describe your application in 1-2 sentences. Include the domain (e.g., freight forwarding, logistics) and main purpose (e.g., creating shipments, managing bookings).',

  // ============================================================================
  // FORM FIELDS
  // ============================================================================
  
  /**
   * Define all form fields that the AI can interact with.
   * 
   * Key: A unique identifier for this field (used in AI actions)
   * Value: Field configuration object
   * 
   * The AI will use these definitions to:
   * - Understand what fields are available
   * - Map natural language to correct values
   * - Set values using the correct form path
   */
  fields: {
    // Example: Dropdown field with predefined options
    exampleDropdown: {
      // Path used with react-hook-form's setValue()
      // Can be nested: 'section.subsection.fieldName'
      formPath: 'exampleField',
      
      // Human-readable label shown to AI for context
      label: 'Example Dropdown',
      
      // Field type determines how the AI interprets values
      // Options: 'text', 'number', 'dropdown', 'async-dropdown', 'date', 'datetime', 'checkbox', 'radio'
      type: 'dropdown',
      
      // Optional: Help the AI understand when to use this field
      description: 'Select the example option',
      
      // Required for dropdown/radio: Available options
      options: [
        {
          // The actual value stored in the form
          value: 'OPTION_A',
          // Natural language terms that should map to this value
          // The AI will recognize any of these and convert to 'OPTION_A'
          aliases: ['option a', 'first option', 'choice a'],
        },
        {
          value: 'OPTION_B',
          aliases: ['option b', 'second option', 'choice b'],
          // Optional: Only show this option when another field has a specific value
          // availableWhen: { anotherField: 'SOME_VALUE' },
        },
      ],
      
      // Optional: This field depends on another field
      // dependsOn: 'anotherField',
      
      // Optional: Default value
      // default: 'OPTION_A',
      
      // Optional: Mark as required
      // required: true,
    },

    // Example: Text field
    exampleText: {
      formPath: 'textField',
      label: 'Example Text Field',
      type: 'text',
      description: 'Enter any text value',
    },

    // Example: Number field
    exampleNumber: {
      formPath: 'numberField',
      label: 'Example Number',
      type: 'number',
      description: 'Enter a numeric value',
    },

    // Example: Async dropdown (for fields that fetch options from API)
    exampleAsyncDropdown: {
      formPath: 'asyncField',
      label: 'Example Async Dropdown',
      type: 'async-dropdown',
      description: 'Search and select from dynamic options (e.g., customers, locations)',
      // Note: async-dropdown doesn't have predefined options
      // The AI will understand it needs to provide search terms
    },

    // Example: Date field
    exampleDate: {
      formPath: 'dateField',
      label: 'Example Date',
      type: 'date',
      description: 'Select a date',
    },

    // Example: Checkbox field
    exampleCheckbox: {
      formPath: 'checkboxField',
      label: 'Example Checkbox',
      type: 'checkbox',
      description: 'Enable or disable this option',
    },

    // Add more fields as needed...
  },

  // ============================================================================
  // TAB NAVIGATION
  // ============================================================================
  
  /**
   * Define the tab structure of your application.
   * The AI can navigate to specific tabs when needed.
   */
  tabs: {
    /**
     * Main/top-level tabs
     */
    main: [
      {
        // Unique identifier (must match what your tab component uses)
        id: 'details',
        // Display label
        label: 'Details',
        // Natural language terms for navigation
        // User can say "go to details" or "show me the main tab"
        aliases: ['details', 'main', 'general', 'overview'],
      },
      {
        id: 'items',
        label: 'Items',
        aliases: ['items', 'line items', 'products'],
      },
      {
        id: 'documents',
        label: 'Documents',
        aliases: ['documents', 'docs', 'files', 'attachments'],
      },
      // Add more tabs as needed...
    ],

    /**
     * Nested tabs (tabs within tabs)
     * Key: Parent tab ID
     * Value: Array of nested tab configs
     */
    nested: {
      // Example: 'items' tab has sub-tabs
      items: [
        {
          id: 'containers',
          label: 'Containers',
          aliases: ['containers', 'container list'],
        },
        {
          id: 'packages',
          label: 'Packages',
          aliases: ['packages', 'packing', 'cartons'],
        },
      ],
    },
  },

  // ============================================================================
  // TABLES
  // ============================================================================
  
  /**
   * Define tables where the AI can add or edit rows.
   * This is useful for things like container lists, line items, etc.
   */
  tables: {
    // Example: Container table
    containers: {
      // Tab path to navigate to before interacting with this table
      // The AI will navigate here automatically before adding rows
      tabPath: ['items', 'containers'],
      
      // Optional: Help the AI understand this table's purpose
      description: 'List of containers for this shipment',
      
      // Fields available in each row
      fields: {
        containerType: {
          formPath: 'containerCode',
          label: 'Container Type',
          type: 'dropdown',
          options: [
            { value: '20GP', aliases: ['20 foot', '20ft', '20 general purpose'] },
            { value: '40GP', aliases: ['40 foot', '40ft', '40 general purpose'] },
            { value: '40HC', aliases: ['40 high cube', '40hc', 'high cube'] },
          ],
        },
        containerNumber: {
          formPath: 'containerNumber',
          label: 'Container Number',
          type: 'text',
          description: 'Container identification number (e.g., MSKU1234567)',
        },
        weight: {
          formPath: 'grossWeight',
          label: 'Gross Weight',
          type: 'number',
        },
        weightUnit: {
          formPath: 'grossWeightUnit',
          label: 'Weight Unit',
          type: 'dropdown',
          options: [
            { value: 'KG', aliases: ['kg', 'kilograms', 'kilo'] },
            { value: 'LB', aliases: ['lb', 'lbs', 'pounds'] },
          ],
          default: 'KG',
        },
      },
    },
    // Add more tables as needed...
  },

  // ============================================================================
  // EXAMPLES (Optional but Recommended)
  // ============================================================================
  
  /**
   * Provide example conversations to improve AI accuracy.
   * These are included in the system prompt as few-shot examples.
   * 
   * Good examples:
   * - Cover common use cases
   * - Show the expected action format
   * - Include variations in phrasing
   */
  examples: [
    {
      // What the user might say
      user: "Set the example dropdown to option A",
      // What actions the AI should generate
      actions: [
        { type: 'SET_FIELD', field: 'exampleDropdown', value: 'OPTION_A' },
      ],
      // Optional: What the AI should say in response
      assistantMessage: "I've set the example dropdown to Option A.",
    },
    {
      user: "Go to the containers tab and add a 40 foot container",
      actions: [
        { type: 'NAVIGATE_TAB', path: ['items', 'containers'] },
        { type: 'ADD_TABLE_ROW', table: 'containers', data: { containerType: '40GP' } },
      ],
      assistantMessage: "I've navigated to the containers tab and added a 40GP container.",
    },
    {
      user: "Add container number MSKU1234567 with weight 25000 kg",
      actions: [
        { type: 'NAVIGATE_TAB', path: ['items', 'containers'] },
        {
          type: 'ADD_TABLE_ROW',
          table: 'containers',
          data: {
            containerNumber: 'MSKU1234567',
            weight: 25000,
            weightUnit: 'KG',
          },
        },
      ],
      assistantMessage: "I've added a container with number MSKU1234567 and gross weight of 25,000 KG.",
    },
    // Add more examples covering your common use cases...
  ],
};
