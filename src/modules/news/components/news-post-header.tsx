"use client";

import UserAvatar from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { CATEGORY_COLORS, STATUS_CLASSES, formatRelativeTime } from "../utils/news-helpers";
import { Clock, MoreVertical, Edit, Globe, EyeOff, Archive, Trash2 } from "lucide-react";

interface NewsPostHeaderProps {
  category: string;
  status: string;
  statusLabel?: string;
  publishedAt: string | null;
  createdAt: string | null;
  onEdit: () => void;
  onDelete: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onArchive: () => void;
  isActing: boolean;
}

export function NewsPostHeader({
  category,
  status,
  statusLabel,
  publishedAt,
  createdAt,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onArchive,
  isActing,
}: NewsPostHeaderProps) {
  const { t, locale } = useTranslation();
  const catStyle = CATEGORY_COLORS[category] ?? {
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-border",
  };
  const statusClass = STATUS_CLASSES[status] ?? "";

  return (
    <div className="flex items-center justify-between gap-3 p-4 pb-2">
      <div className="flex items-center gap-3 min-w-0">
        <UserAvatar name="GraceOS Noticias" color="#4f46e5" className="size-10 font-bold text-xs shrink-0" />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-xs text-foreground truncate">{t("news.editorial")}</span>
            <Badge variant="outline" className={`text-[10px] py-0 px-1.5 font-mono ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}>
              {t(`news.categories.${category}`) || category}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {formatRelativeTime(publishedAt || createdAt, locale, t)}
            </span>
            <span>•</span>
            <span className={`px-1.5 py-0 rounded text-[10px] font-medium border ${statusClass}`}>
              {t(`news.status.${status}`) || statusLabel}
            </span>
          </div>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground shrink-0" disabled={isActing}>
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={onEdit}><Edit className="size-4 mr-2 text-primary" />{t("news.actions.edit")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          {status === "draft" && <DropdownMenuItem onClick={onPublish}><Globe className="size-4 mr-2 text-emerald-500" />{t("news.actions.publish")}</DropdownMenuItem>}
          {status === "published" && <DropdownMenuItem onClick={onUnpublish}><EyeOff className="size-4 mr-2 text-amber-500" />{t("news.actions.unpublish")}</DropdownMenuItem>}
          {status !== "archived" && <DropdownMenuItem onClick={onArchive}><Archive className="size-4 mr-2 text-slate-500" />{t("news.actions.archive")}</DropdownMenuItem>}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive"><Trash2 className="size-4 mr-2" />{t("news.actions.delete")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

