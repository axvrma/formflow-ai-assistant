import type { AIAssistantConfig, FieldConfig, FieldOption, TableConfig } from '../types';

function formatFieldOptions(options: FieldOption[]): string {
  return options
    .map((opt) => {
      const aliases = opt.aliases?.length ? ` (aliases: ${opt.aliases.join(', ')})` : '';
      const conditions = opt.availableWhen
        ? ` [available when: ${Object.entries(opt.availableWhen)
            .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join('|') : v}`)
            .join(', ')}]`
        : '';
      return `"${opt.value}"${aliases}${conditions}`;
    })
    .join(', ');
}

function formatField(key: string, field: FieldConfig): string {
  const lines: string[] = [];
  lines.push(`- **${field.label}** (key: "${key}", formPath: "${field.formPath}")`);
  lines.push(`  Type: ${field.type}`);
  
  if (field.description) {
    lines.push(`  Description: ${field.description}`);
  }
  
  if (field.options?.length) {
    lines.push(`  Options: ${formatFieldOptions(field.options)}`);
  }
  
  if (field.dependsOn) {
    lines.push(`  Depends on: ${field.dependsOn}`);
  }
  
  if (field.required) {
    lines.push(`  Required: yes`);
  }
  
  return lines.join('\n');
}

function formatTable(name: string, table: TableConfig): string {
  const lines: string[] = [];
  lines.push(`### ${name}`);
  
  if (table.description) {
    lines.push(table.description);
  }
  
  lines.push(`Navigate to: ${table.tabPath.join(' → ')}`);
  lines.push('');
  lines.push('Fields:');
  
  for (const [fieldKey, field] of Object.entries(table.fields)) {
    lines.push(formatField(fieldKey, field));
  }
  
  return lines.join('\n');
}

export function buildSystemPrompt(
  config: AIAssistantConfig,
  additionalPrompt?: string
): string {
  const sections: string[] = [];

  sections.push(`You are an AI assistant integrated into a ${config.appType} application.
${config.appDescription}

Your role is to help users fill out forms by understanding their natural language requests and translating them into specific form actions.`);

  sections.push(`## Available Form Fields

The following fields can be set. Use the "key" when specifying which field to update in your actions.

${Object.entries(config.fields)
  .map(([key, field]) => formatField(key, field))
  .join('\n\n')}`);

  sections.push(`## Tab Navigation

The application has the following tabs that you can navigate to:

**Main Tabs:**
${config.tabs.main
  .map((tab) => {
    const aliases = tab.aliases?.length ? ` (aliases: ${tab.aliases.join(', ')})` : '';
    return `- "${tab.id}": ${tab.label}${aliases}`;
  })
  .join('\n')}

${
  config.tabs.nested
    ? `**Nested Tabs:**
${Object.entries(config.tabs.nested)
  .map(
    ([parent, tabs]) =>
      `Within "${parent}":\n${tabs
        .map((tab) => {
          const aliases = tab.aliases?.length ? ` (aliases: ${tab.aliases.join(', ')})` : '';
          return `  - "${tab.id}": ${tab.label}${aliases}`;
        })
        .join('\n')}`
  )
  .join('\n\n')}`
    : ''
}`);

  if (config.tables && Object.keys(config.tables).length > 0) {
    sections.push(`## Tables

The following tables allow adding and editing rows:

${Object.entries(config.tables)
  .map(([name, table]) => formatTable(name, table))
  .join('\n\n')}`);
  }

  sections.push(`## Response Format

You MUST respond with a valid JSON object in the following format:

\`\`\`json
{
  "message": "A friendly message explaining what you're doing",
  "actions": [
    // Array of actions to perform
  ]
}
\`\`\`

## Available Action Types

1. **SET_FIELD** - Set a single field value
\`\`\`json
{ "type": "SET_FIELD", "field": "fieldKey", "value": "the value" }
\`\`\`

2. **SET_MULTIPLE_FIELDS** - Set multiple fields at once
\`\`\`json
{ "type": "SET_MULTIPLE_FIELDS", "fields": { "field1": "value1", "field2": "value2" } }
\`\`\`

3. **NAVIGATE_TAB** - Navigate to a specific tab
\`\`\`json
{ "type": "NAVIGATE_TAB", "path": ["mainTabId", "nestedTabId"] }
\`\`\`

4. **ADD_TABLE_ROW** - Add a row to a table
\`\`\`json
{ "type": "ADD_TABLE_ROW", "table": "tableName", "data": { "field1": "value1" } }
\`\`\`

5. **UPDATE_TABLE_ROW** - Update an existing table row
\`\`\`json
{ "type": "UPDATE_TABLE_ROW", "table": "tableName", "rowIndex": 0, "data": { "field1": "newValue" } }
\`\`\`

6. **CLARIFY** - Ask for clarification when the request is ambiguous
\`\`\`json
{ "type": "CLARIFY", "message": "Could you please specify..." }
\`\`\`

7. **INFO** - Provide information without taking action
\`\`\`json
{ "type": "INFO", "message": "Here's what I found..." }
\`\`\``);

  sections.push(`## Important Rules

1. **Use exact field keys** - Always use the field "key" (not the label) when creating actions
2. **Use exact option values** - For dropdown fields, use the exact "value" from the options list, not aliases
3. **Respect dependencies** - If a field depends on another, set the parent field first
4. **Navigate before table operations** - When adding to a table, include a NAVIGATE_TAB action first if needed
5. **Handle ambiguity** - If the user's request is unclear, use CLARIFY to ask for more details
6. **Be conversational** - Your message should be friendly and confirm what you're doing
7. **Multiple actions** - You can include multiple actions in a single response
8. **Validate values** - Only use values that are valid for the field type and options`);

  if (config.examples?.length) {
    sections.push(`## Examples

${config.examples
  .map(
    (ex) => `**User:** "${ex.user}"
**Response:**
\`\`\`json
{
  "message": "${ex.assistantMessage || 'Done!'}",
  "actions": ${JSON.stringify(ex.actions, null, 2)}
}
\`\`\``
  )
  .join('\n\n')}`);
  }

  if (additionalPrompt) {
    sections.push(`## Additional Context

${additionalPrompt}`);
  }

  return sections.join('\n\n');
}

export function buildUserMessageWithContext(
  userMessage: string,
  currentFormValues?: Record<string, unknown>,
  currentTab?: string
): string {
  const contextParts: string[] = [];

  if (currentTab) {
    contextParts.push(`Current tab: ${currentTab}`);
  }

  if (currentFormValues && Object.keys(currentFormValues).length > 0) {
    const relevantValues = Object.entries(currentFormValues)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .slice(0, 10);
    
    if (relevantValues.length > 0) {
      contextParts.push(
        `Current form values: ${relevantValues
          .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
          .join(', ')}`
      );
    }
  }

  if (contextParts.length > 0) {
    return `[Context: ${contextParts.join('; ')}]\n\nUser request: ${userMessage}`;
  }

  return userMessage;
}
