"use client";

import { Folder, MoreVertical, Eye, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { Item, FileItem } from "../types/items";
import { formatFileSize, formatDateStr } from "../utils/formatters";
import { FileItemIcon } from "./file-item-icon";

interface FileListRowProps {
  item: Item;
  locale: string;
  onFolderClick: (id: string) => void;
  onFileClick: (item: FileItem) => void;
  onRename: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export function FileListRow({
  item,
  locale,
  onFolderClick,
  onFileClick,
  onRename,
  onDelete,
}: FileListRowProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_180px_120px_48px] gap-4 px-4 py-3 hover:bg-muted/50 transition-colors items-center group">
      <div
        className="flex items-center gap-3 cursor-pointer min-w-0"
        onClick={() => {
          if (item.type === "folder") onFolderClick(item.id);
          else onFileClick(item);
        }}
      >
        {item.type === "folder" ? (
          <Folder
            className="size-5 shrink-0 transition-transform group-hover:scale-105"
            style={{ color: item.color || "#3b82f6" }}
          />
        ) : (
          <FileItemIcon item={item} />
        )}
        <span className="font-medium text-sm truncate text-foreground group-hover:text-primary transition-colors">
          {item.name}
        </span>
      </div>

      <div className="text-xs text-muted-foreground hidden sm:block">
        {formatDateStr(item.updated_at, locale, t)}
      </div>

      <div className="text-xs text-muted-foreground hidden sm:block">
        {item.size ? formatFileSize(item.size) : "-"}
      </div>

      <div className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 transition-opacity">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            {item.type === "file" && (
              <DropdownMenuItem onClick={() => onFileClick(item)}>
                <Eye className="size-4 mr-2 text-muted-foreground" />
                <span>{t("storage_manager.preview")}</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onRename(item)}>
              <Edit2 className="size-4 mr-2 text-muted-foreground" />
              <span>{t("storage_manager.rename")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => onDelete(item)}
            >
              <Trash2 className="size-4 mr-2" />
              <span>{t("storage_manager.delete")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

