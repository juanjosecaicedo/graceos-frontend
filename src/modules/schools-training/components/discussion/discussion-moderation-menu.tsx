"use client";

import { CheckCircle2, EyeOff, Eye, MoreHorizontal, Pin, PinOff, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { useLessonCommentsMutations } from "../../hooks/useLessonCommentsMutations";
import { LessonComment } from "../../types";

/** Pin, resolve, hide or delete a post. */
export function DiscussionModerationMenu({ comment }: { comment: LessonComment }) {
  const { t } = useTranslation();
  const { moderate, remove } = useLessonCommentsMutations();
  const isRoot = comment.parent_id === null;
  const run = (data: Parameters<typeof moderate.mutate>[0]["data"]) => moderate.mutate({ id: comment.id, data });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("schools.discussion.actions.menu")}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {isRoot && (
          <DropdownMenuItem onClick={() => run({ is_pinned: !comment.is_pinned })}>
            {comment.is_pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
            {comment.is_pinned ? t("schools.discussion.actions.unpin") : t("schools.discussion.actions.pin")}
          </DropdownMenuItem>
        )}
        {isRoot && comment.type === "question" && (
          <DropdownMenuItem onClick={() => run({ is_resolved: !comment.is_resolved })}>
            {comment.is_resolved ? <Undo2 className="size-4" /> : <CheckCircle2 className="size-4" />}
            {comment.is_resolved ? t("schools.discussion.actions.reopen") : t("schools.discussion.actions.resolve")}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => run({ is_hidden: !comment.is_hidden })}>
          {comment.is_hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          {comment.is_hidden ? t("schools.discussion.actions.show") : t("schools.discussion.actions.hide")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive" onClick={() => remove.mutate(comment.id)}>
          <Trash2 className="size-4" />
          {t("schools.discussion.actions.delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
