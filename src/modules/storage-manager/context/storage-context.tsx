"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useStorageUrlState } from "../hooks/useStorageUrlState";
import { useStorageItems } from "../hooks/useStorageItems";
import { useStorageSelection } from "../hooks/useStorageSelection";
import { useStorageDialogs } from "../hooks/useStorageDialogs";
import { useStorageMutations } from "../hooks/useStorageMutations";
import { useFolderPath } from "../hooks/useFolderPath";
import type { StorageItem } from "../types/items";

type Action = "edit" | "delete";

function useStorageState() {
  const nav = useStorageUrlState();
  const data = useStorageItems(nav.view);
  const path = useFolderPath(nav.view.folder_id);
  const selection = useStorageSelection(data.items, `${nav.view.folder_id}|${nav.view.search}|${nav.view.type}`);
  const dialogs = useStorageDialogs();
  const mutations = useStorageMutations();
  const { hasPermission } = usePermissions();

  const can = (action: Action, item: StorageItem) => {
    const group = item.type === "folder" ? PERMISSIONS.FOLDERS : PERMISSIONS.FILES;
    return hasPermission(action === "edit" ? group.EDIT : group.DELETE);
  };

  return {
    nav,
    view: nav.view,
    data,
    path,
    selection,
    dialogs,
    mutations,
    can,
    canAll: (action: Action, items: StorageItem[]) => items.length > 0 && items.every((i) => can(action, i)),
    canUpload: hasPermission(PERMISSIONS.FILES.CREATE),
    canCreateFolder: hasPermission(PERMISSIONS.FOLDERS.CREATE),
  };
}

type StorageState = ReturnType<typeof useStorageState>;

const StorageContext = createContext<StorageState | null>(null);

export function StorageProvider({ children }: { children: ReactNode }) {
  return <StorageContext.Provider value={useStorageState()}>{children}</StorageContext.Provider>;
}

export function useStorage() {
  const value = useContext(StorageContext);
  if (!value) throw new Error("useStorage must be used inside StorageProvider");
  return value;
}
