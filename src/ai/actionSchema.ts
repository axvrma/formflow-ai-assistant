/**
 * JSON Schema for AI response validation
 * This can be used with an LLM JSON output mode for more reliable structured output
 */
export const aiResponseSchema = {
  type: 'object',
  required: ['message', 'actions'],
  properties: {
    message: {
      type: 'string',
      description: 'A friendly message explaining what actions are being taken',
    },
    actions: {
      type: 'array',
      description: 'Array of actions to perform on the form',
      items: {
        oneOf: [
          {
            type: 'object',
            required: ['type', 'field', 'value'],
            properties: {
              type: { const: 'SET_FIELD' },
              field: { type: 'string', description: 'The field key to set' },
              value: { description: 'The value to set' },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'fields'],
            properties: {
              type: { const: 'SET_MULTIPLE_FIELDS' },
              fields: {
                type: 'object',
                description: 'Map of field keys to values',
                additionalProperties: true,
              },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'path'],
            properties: {
              type: { const: 'NAVIGATE_TAB' },
              path: {
                type: 'array',
                items: { type: 'string' },
                description: 'Array of tab IDs to navigate through',
              },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'table', 'data'],
            properties: {
              type: { const: 'ADD_TABLE_ROW' },
              table: { type: 'string', description: 'The table key' },
              data: {
                type: 'object',
                description: 'Data for the new row',
                additionalProperties: true,
              },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'table', 'rowIndex', 'data'],
            properties: {
              type: { const: 'UPDATE_TABLE_ROW' },
              table: { type: 'string', description: 'The table key' },
              rowIndex: { type: 'number', description: 'Index of the row to update' },
              data: {
                type: 'object',
                description: 'Data to update in the row',
                additionalProperties: true,
              },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'message'],
            properties: {
              type: { const: 'CLARIFY' },
              message: { type: 'string', description: 'Clarification question' },
            },
            additionalProperties: false,
          },
          {
            type: 'object',
            required: ['type', 'message'],
            properties: {
              type: { const: 'INFO' },
              message: { type: 'string', description: 'Informational message' },
            },
            additionalProperties: false,
          },
        ],
      },
    },
  },
  additionalProperties: false,
} as const;

export type AIResponseSchema = typeof aiResponseSchema;
