import { useCallback } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type {
  AIAction,
  AIAssistantConfig,
  TabNavigator,
  TableHandler,
  FieldConfig,
  UIAdapterConfig,
} from '../types';

interface UseActionExecutorOptions {
  config: AIAssistantConfig;
  formMethods: UseFormReturn<Record<string, unknown>>;
  tabNavigator: TabNavigator;
  tableHandlers?: Record<string, TableHandler>;
  uiAdapter?: UIAdapterConfig;
  onActionExecuted?: (action: AIAction, success: boolean) => void;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const dispatchMouseClick = (element: HTMLElement) => {
  element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
  element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
};

const setNativeInputValue = (input: HTMLInputElement, value: string) => {
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value'
  )?.set;

  nativeInputValueSetter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

export function useActionExecutor({
  config,
  formMethods,
  tabNavigator,
  tableHandlers,
  uiAdapter,
  onActionExecuted,
}: UseActionExecutorOptions) {
  const { setValue } = formMethods;

  const resolveFieldValue = useCallback(
    (fieldKey: string, value: unknown): unknown => {
      const fieldConfig = config.fields[fieldKey];
      if (!fieldConfig) {
        return value;
      }

      if (fieldConfig.options && typeof value === 'string') {
        const normalizedValue = value.toLowerCase().trim();
        
        for (const option of fieldConfig.options) {
          if (option.value.toLowerCase() === normalizedValue) {
            return option.value;
          }
          
          if (option.aliases?.some((alias) => alias.toLowerCase() === normalizedValue)) {
            return option.value;
          }
        }
      }

      return value;
    },
    [config.fields]
  );

  const getFormPath = useCallback(
    (fieldKey: string): string | null => {
      const fieldConfig = config.fields[fieldKey];
      return fieldConfig?.formPath ?? null;
    },
    [config.fields]
  );

  const getTableFieldConfig = useCallback(
    (tableName: string, fieldKey: string): FieldConfig | null => {
      const tableConfig = config.tables?.[tableName];
      return tableConfig?.fields[fieldKey] ?? null;
    },
    [config.tables]
  );

  const executeSetField = useCallback(
    async (fieldKey: string, value: unknown): Promise<ActionResult> => {
      const formPath = getFormPath(fieldKey);
      if (!formPath) {
        return {
          success: false,
          error: `Unknown field: ${fieldKey}`,
        };
      }

      try {
        const fieldConfig = config.fields[fieldKey];

        if (fieldConfig?.type === 'async-dropdown') {
          const asyncDropdownAdapter = uiAdapter?.asyncDropdown;
          if (!asyncDropdownAdapter) {
            return {
              success: false,
              error: 'No async dropdown UI adapter configured',
            };
          }

          const trigger = asyncDropdownAdapter.getTrigger(fieldConfig, formPath);
          if (!trigger) {
            return {
              success: false,
              error: `Async dropdown trigger not found for field: ${fieldKey}`,
            };
          }

          dispatchMouseClick(trigger);
          await wait(asyncDropdownAdapter.openWaitMs ?? 2000);

          const popover = asyncDropdownAdapter.getPopover();
          if (!popover) {
            return {
              success: false,
              error: `Async dropdown popover did not open for field: ${fieldKey}`,
            };
          }

          const searchInput = asyncDropdownAdapter.getSearchInput(popover);
          if (!searchInput) {
            return {
              success: false,
              error: `Async dropdown search input not found for field: ${fieldKey}`,
            };
          }

          const searchValue = String(value ?? '');
          searchInput.focus();
          setNativeInputValue(searchInput, searchValue);
          await wait(asyncDropdownAdapter.searchWaitMs ?? 2000);

          const refreshedPopover = asyncDropdownAdapter.getPopover() ?? popover;
          const option = asyncDropdownAdapter.getOptions(refreshedPopover)[0];

          if (!option) {
            return {
              success: false,
              error: `No async dropdown option found for field: ${fieldKey} and search: ${searchValue}`,
            };
          }

          dispatchMouseClick(option);
          await wait(asyncDropdownAdapter.afterSelectWaitMs ?? 100);
          return { success: true };
        }

        const resolvedValue = resolveFieldValue(fieldKey, value);
        setValue(formPath, resolvedValue, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
        return { success: true };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to set field',
        };
      }
    },
    [config.fields, getFormPath, resolveFieldValue, setValue, uiAdapter]
  );

  const executeSetMultipleFields = useCallback(
    async (fields: Record<string, unknown>): Promise<ActionResult> => {
      const errors: string[] = [];

      for (const [fieldKey, value] of Object.entries(fields)) {
        const result = await executeSetField(fieldKey, value);
        if (!result.success && result.error) {
          errors.push(result.error);
        }
      }

      if (errors.length > 0) {
        return {
          success: false,
          error: errors.join('; '),
        };
      }

      return { success: true };
    },
    [executeSetField]
  );

  const executeNavigateTab = useCallback(
    (path: string[]): ActionResult => {
      if (path.length === 0) {
        return {
          success: false,
          error: 'Tab path is empty',
        };
      }

      try {
        const [mainTabId, ...nestedPath] = path;

        const mainTab = config.tabs.main.find(
          (tab) =>
            tab.id === mainTabId ||
            tab.aliases?.some((alias) => alias.toLowerCase() === mainTabId.toLowerCase())
        );

        if (!mainTab) {
          return {
            success: false,
            error: `Unknown tab: ${mainTabId}`,
          };
        }

        tabNavigator.setTab(mainTab.id);

        if (nestedPath.length > 0 && config.tabs.nested?.[mainTab.id]) {
          const nestedTabs = config.tabs.nested[mainTab.id];
          const nestedNavigator = tabNavigator.nestedTabNavigators?.[mainTab.id];

          if (nestedNavigator) {
            for (const nestedTabId of nestedPath) {
              const nestedTab = nestedTabs.find(
                (tab) =>
                  tab.id === nestedTabId ||
                  tab.aliases?.some(
                    (alias) => alias.toLowerCase() === nestedTabId.toLowerCase()
                  )
              );

              if (nestedTab) {
                nestedNavigator.setTab(nestedTab.id);
              }
            }
          }
        }

        return { success: true };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to navigate',
        };
      }
    },
    [config.tabs, tabNavigator]
  );

  const executeAddTableRow = useCallback(
    (tableName: string, data: Record<string, unknown>): ActionResult => {
      const tableConfig = config.tables?.[tableName];
      if (!tableConfig) {
        return {
          success: false,
          error: `Unknown table: ${tableName}`,
        };
      }

      const tableHandler = tableHandlers?.[tableName];
      if (!tableHandler) {
        return {
          success: false,
          error: `No handler registered for table: ${tableName}`,
        };
      }

      try {
        const resolvedData: Record<string, unknown> = {};

        for (const [fieldKey, value] of Object.entries(data)) {
          const fieldConfig = getTableFieldConfig(tableName, fieldKey);
          
          if (fieldConfig) {
            if (fieldConfig.options && typeof value === 'string') {
              const normalizedValue = value.toLowerCase().trim();
              let resolved = value;

              for (const option of fieldConfig.options) {
                if (option.value.toLowerCase() === normalizedValue) {
                  resolved = option.value;
                  break;
                }
                if (option.aliases?.some((a) => a.toLowerCase() === normalizedValue)) {
                  resolved = option.value;
                  break;
                }
              }

              resolvedData[fieldConfig.formPath] = resolved;
            } else {
              resolvedData[fieldConfig.formPath] = value;
            }
          } else {
            resolvedData[fieldKey] = value;
          }
        }

        for (const [, fieldConfig] of Object.entries(tableConfig.fields)) {
          if (fieldConfig.default !== undefined && resolvedData[fieldConfig.formPath] === undefined) {
            resolvedData[fieldConfig.formPath] = fieldConfig.default;
          }
        }

        tableHandler.append(resolvedData);
        return { success: true };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to add row',
        };
      }
    },
    [config.tables, tableHandlers, getTableFieldConfig]
  );

  const executeUpdateTableRow = useCallback(
    (
      tableName: string,
      rowIndex: number,
      data: Record<string, unknown>
    ): ActionResult => {
      const tableConfig = config.tables?.[tableName];
      if (!tableConfig) {
        return {
          success: false,
          error: `Unknown table: ${tableName}`,
        };
      }

      const tableHandler = tableHandlers?.[tableName];
      if (!tableHandler?.update) {
        return {
          success: false,
          error: `No update handler registered for table: ${tableName}`,
        };
      }

      try {
        const resolvedData: Record<string, unknown> = {};

        for (const [fieldKey, value] of Object.entries(data)) {
          const fieldConfig = getTableFieldConfig(tableName, fieldKey);
          
          if (fieldConfig) {
            resolvedData[fieldConfig.formPath] = value;
          } else {
            resolvedData[fieldKey] = value;
          }
        }

        tableHandler.update(rowIndex, resolvedData);
        return { success: true };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to update row',
        };
      }
    },
    [config.tables, tableHandlers, getTableFieldConfig]
  );

  const executeAction = useCallback(
    async (action: AIAction): Promise<ActionResult> => {
      let result: ActionResult;

      switch (action.type) {
        case 'SET_FIELD':
          result = await executeSetField(action.field, action.value);
          break;

        case 'SET_MULTIPLE_FIELDS':
          result = await executeSetMultipleFields(action.fields);
          break;

        case 'NAVIGATE_TAB':
          result = executeNavigateTab(action.path);
          break;

        case 'ADD_TABLE_ROW':
          result = executeAddTableRow(action.table, action.data);
          break;

        case 'UPDATE_TABLE_ROW':
          result = executeUpdateTableRow(action.table, action.rowIndex, action.data);
          break;

        case 'CLARIFY':
        case 'INFO':
          result = { success: true };
          break;

        default:
          result = {
            success: false,
            error: `Unknown action type: ${(action as AIAction).type}`,
          };
      }

      onActionExecuted?.(action, result.success);
      return result;
    },
    [
      executeSetField,
      executeSetMultipleFields,
      executeNavigateTab,
      executeAddTableRow,
      executeUpdateTableRow,
      onActionExecuted,
    ]
  );

  const executeActions = useCallback(
    async (actions: AIAction[]): Promise<{ success: boolean; errors: string[] }> => {
      const errors: string[] = [];

      for (const action of actions) {
        const result = await executeAction(action);
        if (!result.success && result.error) {
          errors.push(result.error);
        }
      }

      return {
        success: errors.length === 0,
        errors,
      };
    },
    [executeAction]
  );

  return {
    executeAction,
    executeActions,
    resolveFieldValue,
    getFormPath,
  };
}
