import type { AIAssistantConfig, FieldConfig, TabConfig, TableConfig } from '../types';

export interface ValidationError {
  path: string;
  message: string;
}

function validateFieldConfig(
  fieldKey: string,
  field: FieldConfig,
  path: string
): ValidationError[] {
  const errors: ValidationError[] = [];
  const fieldPath = `${path}.${fieldKey}`;

  if (!field.formPath || typeof field.formPath !== 'string') {
    errors.push({
      path: `${fieldPath}.formPath`,
      message: 'formPath is required and must be a string',
    });
  }

  if (!field.label || typeof field.label !== 'string') {
    errors.push({
      path: `${fieldPath}.label`,
      message: 'label is required and must be a string',
    });
  }

  const validTypes = ['text', 'number', 'dropdown', 'async-dropdown', 'date', 'datetime', 'checkbox', 'radio'];
  if (!field.type || !validTypes.includes(field.type)) {
    errors.push({
      path: `${fieldPath}.type`,
      message: `type must be one of: ${validTypes.join(', ')}`,
    });
  }

  if ((field.type === 'dropdown' || field.type === 'radio') && !field.options?.length) {
    errors.push({
      path: `${fieldPath}.options`,
      message: `${field.type} fields must have at least one option`,
    });
  }

  if (field.options) {
    field.options.forEach((option, index) => {
      if (!option.value) {
        errors.push({
          path: `${fieldPath}.options[${index}].value`,
          message: 'option value is required',
        });
      }
    });
  }

  return errors;
}

function validateTabConfig(
  tab: TabConfig,
  index: number,
  path: string
): ValidationError[] {
  const errors: ValidationError[] = [];
  const tabPath = `${path}[${index}]`;

  if (!tab.id || typeof tab.id !== 'string') {
    errors.push({
      path: `${tabPath}.id`,
      message: 'tab id is required and must be a string',
    });
  }

  if (!tab.label || typeof tab.label !== 'string') {
    errors.push({
      path: `${tabPath}.label`,
      message: 'tab label is required and must be a string',
    });
  }

  return errors;
}

function validateTableConfig(
  tableName: string,
  table: TableConfig,
  config: AIAssistantConfig
): ValidationError[] {
  const errors: ValidationError[] = [];
  const tablePath = `tables.${tableName}`;

  if (!table.tabPath || !Array.isArray(table.tabPath) || table.tabPath.length === 0) {
    errors.push({
      path: `${tablePath}.tabPath`,
      message: 'tabPath is required and must be a non-empty array',
    });
  } else {
    const [mainTabId, ...nestedPath] = table.tabPath;
    const mainTabExists = config.tabs.main.some((t) => t.id === mainTabId);
    
    if (!mainTabExists) {
      errors.push({
        path: `${tablePath}.tabPath`,
        message: `Main tab "${mainTabId}" does not exist in tabs.main`,
      });
    }

    if (nestedPath.length > 0 && config.tabs.nested?.[mainTabId]) {
      const nestedTabs = config.tabs.nested[mainTabId];
      for (const nestedTabId of nestedPath) {
        const nestedTabExists = nestedTabs.some((t) => t.id === nestedTabId);
        if (!nestedTabExists) {
          errors.push({
            path: `${tablePath}.tabPath`,
            message: `Nested tab "${nestedTabId}" does not exist in tabs.nested.${mainTabId}`,
          });
        }
      }
    }
  }

  if (!table.fields || Object.keys(table.fields).length === 0) {
    errors.push({
      path: `${tablePath}.fields`,
      message: 'Table must have at least one field',
    });
  } else {
    for (const [fieldKey, field] of Object.entries(table.fields)) {
      errors.push(...validateFieldConfig(fieldKey, field, `${tablePath}.fields`));
    }
  }

  return errors;
}

export function validateConfig(config: AIAssistantConfig): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!config.appType || typeof config.appType !== 'string') {
    errors.push({
      path: 'appType',
      message: 'appType is required and must be a string',
    });
  }

  if (!config.appDescription || typeof config.appDescription !== 'string') {
    errors.push({
      path: 'appDescription',
      message: 'appDescription is required and must be a string',
    });
  }

  if (!config.fields || Object.keys(config.fields).length === 0) {
    errors.push({
      path: 'fields',
      message: 'At least one field must be defined',
    });
  } else {
    for (const [fieldKey, field] of Object.entries(config.fields)) {
      errors.push(...validateFieldConfig(fieldKey, field, 'fields'));
    }

    for (const [fieldKey, field] of Object.entries(config.fields)) {
      if (field.dependsOn && !config.fields[field.dependsOn]) {
        errors.push({
          path: `fields.${fieldKey}.dependsOn`,
          message: `Depends on unknown field: ${field.dependsOn}`,
        });
      }
    }
  }

  if (!config.tabs?.main || !Array.isArray(config.tabs.main) || config.tabs.main.length === 0) {
    errors.push({
      path: 'tabs.main',
      message: 'At least one main tab must be defined',
    });
  } else {
    config.tabs.main.forEach((tab, index) => {
      errors.push(...validateTabConfig(tab, index, 'tabs.main'));
    });

    const mainTabIds = config.tabs.main.map((t) => t.id);
    const duplicateIds = mainTabIds.filter((id, i) => mainTabIds.indexOf(id) !== i);
    if (duplicateIds.length > 0) {
      errors.push({
        path: 'tabs.main',
        message: `Duplicate tab IDs: ${[...new Set(duplicateIds)].join(', ')}`,
      });
    }
  }

  if (config.tabs?.nested) {
    for (const [parentId, nestedTabs] of Object.entries(config.tabs.nested)) {
      const parentExists = config.tabs.main.some((t) => t.id === parentId);
      if (!parentExists) {
        errors.push({
          path: `tabs.nested.${parentId}`,
          message: `Parent tab "${parentId}" does not exist in tabs.main`,
        });
      }

      nestedTabs.forEach((tab, index) => {
        errors.push(...validateTabConfig(tab, index, `tabs.nested.${parentId}`));
      });
    }
  }

  if (config.tables) {
    for (const [tableName, table] of Object.entries(config.tables)) {
      errors.push(...validateTableConfig(tableName, table, config));
    }
  }

  if (config.examples) {
    config.examples.forEach((example, index) => {
      if (!example.user || typeof example.user !== 'string') {
        errors.push({
          path: `examples[${index}].user`,
          message: 'Example user message is required',
        });
      }

      if (!example.actions || !Array.isArray(example.actions)) {
        errors.push({
          path: `examples[${index}].actions`,
          message: 'Example actions must be an array',
        });
      }
    });
  }

  return errors;
}

export function isValidConfig(config: AIAssistantConfig): boolean {
  return validateConfig(config).length === 0;
}

export function formatValidationErrors(errors: ValidationError[]): string {
  if (errors.length === 0) {
    return 'Configuration is valid.';
  }

  return [
    `Found ${errors.length} validation error(s):`,
    '',
    ...errors.map((e) => `  - ${e.path}: ${e.message}`),
  ].join('\n');
}
