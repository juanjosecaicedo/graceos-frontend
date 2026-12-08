"use client";

import Link from "next/link";
import { Download, Eye, FolderInput, FolderOpen, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import type { StorageItem } from "../../types/items";

export function ItemActionsMenu({ item }: { item: StorageItem }) {
  const { t } = useTranslation();
  const { nav, dialogs, can } = useStorage();
  const isFile = item.type === "file";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8" aria-label={t("storage_manager.actions.more", { name: item.name })}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      {/* bg-popover: the base menu is translucent and the list behind it showed through */}
      <DropdownMenuContent align="end" className="w-52 bg-popover before:hidden">
        {isFile ? (
          <DropdownMenuItem onSelect={() => dialogs.openPreview(item.key)}>
            <Eye /> {t("storage_manager.preview")}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => nav.openFolder(item.id)}>
            <FolderOpen /> {t("storage_manager.actions.open")}
          </DropdownMenuItem>
        )}
        {isFile && (
          <DropdownMenuItem asChild>
            <Link href={`/api/files/${item.id}/download`} target="_blank">
              <Download /> {t("storage_manager.download")}
            </Link>
          </DropdownMenuItem>
        )}
        {isFile && can("edit", item) && (
          <DropdownMenuItem onSelect={() => dialogs.openAccess(item.id)}>
            <Users /> {t("storage_manager.actions.access")}
          </DropdownMenuItem>
        )}
        {can("edit", item) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => dialogs.openMove([item])}>
              <FolderInput /> {t("storage_manager.actions.move")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => dialogs.openRename(item)}>
              <Pencil /> {t("storage_manager.rename")}
            </DropdownMenuItem>
          </>
        )}
        {can("delete", item) && (
          <DropdownMenuItem variant="destructive" onSelect={() => dialogs.openDelete([item])}>
            <Trash2 /> {t("storage_manager.delete")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
