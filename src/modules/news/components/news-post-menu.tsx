"use client";

import { useState } from "react";
import { Archive, Edit, EyeOff, Globe, MessageSquare, MessageSquareOff, MoreHorizontal, Trash2 } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { NewsResource } from "@/modules/news/types";
import { useNewsEngagement } from "../hooks/useNewsEngagement";
import { NewsDeleteDialog } from "./news-delete-dialog";
import type { NewsPostHandlers } from "./news-social-post";

export function NewsPostMenu({ item, ...actions }: NewsPostHandlers & { item: NewsResource }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { comments_setting } = useNewsEngagement();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { status, comments_enabled, title } = item.attributes;
  const canEdit = hasPermission(PERMISSIONS.NEWS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.NEWS.DELETE);

  if (!canEdit && !canDelete) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={t("news.actions.menu")} className="size-10 shrink-0" disabled={actions.isActing}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {canEdit && (
            <>
              <DropdownMenuItem onClick={actions.onEdit}><Edit />{t("news.actions.edit")}</DropdownMenuItem>
              {status === "published" && (
                <>
                  <DropdownMenuItem onClick={() => comments_setting.mutate({ id: item.id, on: !comments_enabled })}>
                    {comments_enabled ? <MessageSquareOff /> : <MessageSquare />}
                    {t(comments_enabled ? "news.actions.close_comments" : "news.actions.open_comments")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={actions.onUnpublish}><EyeOff />{t("news.actions.unpublish")}</DropdownMenuItem>
                </>
              )}
              {status !== "published" && <DropdownMenuItem onClick={actions.onPublish}><Globe />{t("news.actions.publish")}</DropdownMenuItem>}
              {status !== "archived" && <DropdownMenuItem onClick={actions.onArchive}><Archive />{t("news.actions.archive")}</DropdownMenuItem>}
            </>
          )}
          {canEdit && canDelete && <DropdownMenuSeparator />}
          {canDelete && (
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2 />{t("news.actions.delete")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <NewsDeleteDialog open={confirmDelete} onOpenChange={setConfirmDelete} title={title} onConfirm={actions.onDelete} />
    </>
  );
}
