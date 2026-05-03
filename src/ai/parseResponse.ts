import type { AIAction, AIResponse } from '../types';

export class AIResponseParseError extends Error {
  constructor(
    message: string,
    public readonly rawResponse: string
  ) {
    super(message);
    this.name = 'AIResponseParseError';
  }
}

function extractJsonFromResponse(response: string): string {
  const trimmed = response.trim();
  
  if (trimmed.startsWith('{')) {
    const lastBrace = trimmed.lastIndexOf('}');
    if (lastBrace !== -1) {
      return trimmed.substring(0, lastBrace + 1);
    }
    return trimmed;
  }
  
  const jsonBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    return jsonBlockMatch[1].trim();
  }
  
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return jsonMatch[0];
  }
  
  throw new AIResponseParseError(
    'Could not find JSON in response',
    response
  );
}

function validateAction(action: unknown, index: number): AIAction {
  if (!action || typeof action !== 'object') {
    throw new AIResponseParseError(
      `Action at index ${index} is not an object`,
      JSON.stringify(action)
    );
  }

  const actionObj = action as Record<string, unknown>;
  
  if (!actionObj.type || typeof actionObj.type !== 'string') {
    throw new AIResponseParseError(
      `Action at index ${index} is missing a valid "type" field`,
      JSON.stringify(action)
    );
  }

  const validTypes = [
    'SET_FIELD',
    'SET_MULTIPLE_FIELDS',
    'NAVIGATE_TAB',
    'ADD_TABLE_ROW',
    'UPDATE_TABLE_ROW',
    'CLARIFY',
    'INFO',
  ];

  if (!validTypes.includes(actionObj.type)) {
    throw new AIResponseParseError(
      `Action at index ${index} has invalid type "${actionObj.type}"`,
      JSON.stringify(action)
    );
  }

  switch (actionObj.type) {
    case 'SET_FIELD':
      if (typeof actionObj.field !== 'string') {
        throw new AIResponseParseError(
          `SET_FIELD action at index ${index} is missing "field"`,
          JSON.stringify(action)
        );
      }
      if (actionObj.value === undefined) {
        throw new AIResponseParseError(
          `SET_FIELD action at index ${index} is missing "value"`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'SET_FIELD',
        field: actionObj.field,
        value: actionObj.value,
      };

    case 'SET_MULTIPLE_FIELDS':
      if (!actionObj.fields || typeof actionObj.fields !== 'object') {
        throw new AIResponseParseError(
          `SET_MULTIPLE_FIELDS action at index ${index} is missing "fields" object`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'SET_MULTIPLE_FIELDS',
        fields: actionObj.fields as Record<string, unknown>,
      };

    case 'NAVIGATE_TAB':
      if (!Array.isArray(actionObj.path)) {
        throw new AIResponseParseError(
          `NAVIGATE_TAB action at index ${index} is missing "path" array`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'NAVIGATE_TAB',
        path: actionObj.path as string[],
      };

    case 'ADD_TABLE_ROW':
      if (typeof actionObj.table !== 'string') {
        throw new AIResponseParseError(
          `ADD_TABLE_ROW action at index ${index} is missing "table"`,
          JSON.stringify(action)
        );
      }
      if (!actionObj.data || typeof actionObj.data !== 'object') {
        throw new AIResponseParseError(
          `ADD_TABLE_ROW action at index ${index} is missing "data" object`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'ADD_TABLE_ROW',
        table: actionObj.table,
        data: actionObj.data as Record<string, unknown>,
      };

    case 'UPDATE_TABLE_ROW':
      if (typeof actionObj.table !== 'string') {
        throw new AIResponseParseError(
          `UPDATE_TABLE_ROW action at index ${index} is missing "table"`,
          JSON.stringify(action)
        );
      }
      if (typeof actionObj.rowIndex !== 'number') {
        throw new AIResponseParseError(
          `UPDATE_TABLE_ROW action at index ${index} is missing "rowIndex"`,
          JSON.stringify(action)
        );
      }
      if (!actionObj.data || typeof actionObj.data !== 'object') {
        throw new AIResponseParseError(
          `UPDATE_TABLE_ROW action at index ${index} is missing "data" object`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'UPDATE_TABLE_ROW',
        table: actionObj.table,
        rowIndex: actionObj.rowIndex,
        data: actionObj.data as Record<string, unknown>,
      };

    case 'CLARIFY':
      if (typeof actionObj.message !== 'string') {
        throw new AIResponseParseError(
          `CLARIFY action at index ${index} is missing "message"`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'CLARIFY',
        message: actionObj.message,
      };

    case 'INFO':
      if (typeof actionObj.message !== 'string') {
        throw new AIResponseParseError(
          `INFO action at index ${index} is missing "message"`,
          JSON.stringify(action)
        );
      }
      return {
        type: 'INFO',
        message: actionObj.message,
      };

    default:
      throw new AIResponseParseError(
        `Unknown action type at index ${index}`,
        JSON.stringify(action)
      );
  }
}

export function parseAIResponse(rawResponse: string): AIResponse {
  const jsonString = extractJsonFromResponse(rawResponse);
  
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (e) {
    throw new AIResponseParseError(
      `Failed to parse JSON: ${e instanceof Error ? e.message : 'Unknown error'}`,
      rawResponse
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new AIResponseParseError(
      'Response is not an object',
      rawResponse
    );
  }

  const response = parsed as Record<string, unknown>;

  if (typeof response.message !== 'string') {
    throw new AIResponseParseError(
      'Response is missing "message" field',
      rawResponse
    );
  }

  if (!Array.isArray(response.actions)) {
    throw new AIResponseParseError(
      'Response is missing "actions" array',
      rawResponse
    );
  }

  const validatedActions = response.actions.map((action, index) =>
    validateAction(action, index)
  );

  return {
    message: response.message,
    actions: validatedActions,
  };
}

export function createFallbackResponse(error: Error, rawResponse?: string): AIResponse {
  console.error('AI Response Parse Error:', error);
  
  return {
    message: rawResponse 
      ? `I understood your request but had trouble formatting my response. Here's what I tried to say: ${rawResponse.substring(0, 200)}...`
      : 'I had trouble processing that request. Could you try rephrasing it?',
    actions: [],
  };
}
