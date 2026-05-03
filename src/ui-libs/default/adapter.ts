import type { UIAdapterConfig } from '../../types';

export const defaultUIAdapter: UIAdapterConfig = {
  asyncDropdown: {
    getTrigger: (_field, formPath) => document.getElementById(formPath),
    getPopover: () => {
      const popovers = Array.from(document.querySelectorAll('[role="listbox"]'));
      return (popovers[popovers.length - 1] as HTMLElement | undefined) ?? null;
    },
    getSearchInput: (popover) => {
      const inputs = Array.from(popover.querySelectorAll('input'));
      return (inputs[0] as HTMLInputElement | undefined) ?? null;
    },
    getOptions: (popover) => Array.from(popover.querySelectorAll('[role="option"]')) as HTMLElement[],
    openWaitMs: 2000,
    searchWaitMs: 2000,
    afterSelectWaitMs: 100,
  },
};
