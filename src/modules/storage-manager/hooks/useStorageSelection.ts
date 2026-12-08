import { useState } from "react";
import type { StorageItem } from "../types/items";

/** Checkbox selection (bulk actions) and the focused item shown in the details panel. */
export function useStorageSelection(items: StorageItem[], scope: string) {
  const [state, setState] = useState({ scope, selected: [] as string[], focused: null as string | null });
  const current = state.scope === scope ? state : { scope, selected: [], focused: null };

  const selected = items.filter((i) => current.selected.includes(i.key));
  const focused = items.find((i) => i.key === current.focused) ?? null;

  const toggle = (key: string) =>
    setState({
      ...current,
      selected: current.selected.includes(key) ? current.selected.filter((k) => k !== key) : [...current.selected, key],
    });

  return {
    selected,
    focused,
    isSelected: (key: string) => current.selected.includes(key),
    allSelected: items.length > 0 && selected.length === items.length,
    toggle,
    toggleAll: () => setState({ ...current, selected: selected.length === items.length ? [] : items.map((i) => i.key) }),
    clear: () => setState({ ...current, selected: [] }),
    focus: (key: string | null) => setState({ ...current, focused: key }),
  };
}
