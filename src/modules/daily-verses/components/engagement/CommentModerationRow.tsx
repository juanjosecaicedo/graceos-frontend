"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import type { DailyVerseCommentResource } from "../../types";

interface Props {
  comment: DailyVerseCommentResource;
  canModerate: boolean;
  busy: boolean;
  onToggleHidden: (hidden: boolean) => void;
  onDelete: () => void;
}

export function CommentModerationRow({ comment, canModerate, busy, onToggleHidden, onDelete }: Props) {
  const { t, locale } = useTranslation();
  const a = comment.attributes;
  const date = new Date(a.created_at).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });

  return (
    <li className={cn("flex gap-3 py-3", a.is_hidden && "opacity-60")}>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{a.author_name}</span>
          {a.is_anonymous && <Badge variant="outline">{t("daily_verse.engagement.anonymous")}</Badge>}
          {a.is_hidden && <Badge variant="secondary">{t("daily_verse.engagement.hidden_badge")}</Badge>}
          <span className="text-xs text-muted-foreground">{date}</span>
        </div>
        <p className="whitespace-pre-line break-words text-sm">{a.body}</p>
        {a.is_hidden && a.hidden_by_name && (
          <p className="text-xs text-muted-foreground">
            {t("daily_verse.engagement.hidden_by", { name: a.hidden_by_name })}
          </p>
        )}
      </div>
      {canModerate && (
        <div className="flex shrink-0 items-start gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy}
            onClick={() => onToggleHidden(!a.is_hidden)}
            aria-label={a.is_hidden ? t("daily_verse.engagement.restore") : t("daily_verse.engagement.hide")}
            title={a.is_hidden ? t("daily_verse.engagement.restore") : t("daily_verse.engagement.hide")}
          >
            {a.is_hidden ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy}
            onClick={onDelete}
            aria-label={t("daily_verse.engagement.delete")}
            title={t("daily_verse.engagement.delete")}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      )}
    </li>
  );
}
