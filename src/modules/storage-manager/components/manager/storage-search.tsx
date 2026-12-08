"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";

const DEBOUNCE_MS = 350;

export function StorageSearch() {
  const { t } = useTranslation();
  const { view, nav } = useStorage();
  const [value, setValue] = useState(view.search);
  const [synced, setSynced] = useState(view.search);

  // URL changed from elsewhere (tree, back button): show its value
  if (view.search !== synced) {
    setSynced(view.search);
    setValue(view.search);
  }

  useEffect(() => {
    if (value.trim() === view.search) return;
    const id = setTimeout(() => nav.setSearch(value.trim()), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [value, view.search, nav]);

  return (
    <InputGroup className="w-full sm:w-64">
      <InputGroupAddon>
        <Search className="size-4" />
      </InputGroupAddon>
      <InputGroupInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t("storage_manager.search_placeholder")}
        aria-label={t("storage_manager.search_placeholder")}
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" onClick={() => setValue("")} aria-label={t("storage_manager.clear_search")}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
