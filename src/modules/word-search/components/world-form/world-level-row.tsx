"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil, Sparkles } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WordSearchLevelResource } from "../../types";
import { ConfirmDeleteButton } from "../shared/confirm-delete-button";
import { DifficultyBadge } from "../shared/difficulty-badge";

interface Props {
  level: WordSearchLevelResource;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy: boolean;
  onMove: (delta: number) => void;
  onDelete: () => void;
}

export function WorldLevelRow({ level, canMoveUp, canMoveDown, busy, onMove, onDelete }: Props) {
  const { t, locale } = useTranslation();
  const a = level.attributes;
  const words = (a.words ?? []).map((w) => w.display).join(" · ");

  return (
    <div className="flex flex-wrap items-center gap-3 py-3">
      <span className="w-14 text-sm font-semibold tabular-nums text-muted-foreground">
        {a.number ? t("word_search.levels.number", { number: a.number }) : `#${a.position}`}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 font-medium">
          {a.title}
          <DifficultyBadge difficulty={a.difficulty} />
          {a.source === "ai" && <Sparkles className="size-4 text-muted-foreground" aria-label={t("word_search.levels.from_ai")} />}
        </div>
        <p className="truncate text-xs text-muted-foreground">{words}</p>
      </div>
      <div className="flex items-center gap-1">
        <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
          <Button variant="ghost" size="icon" disabled={!canMoveUp || busy} onClick={() => onMove(-1)} aria-label={t("word_search.worlds.move_up")}>
            <ArrowUp />
          </Button>
          <Button variant="ghost" size="icon" disabled={!canMoveDown || busy} onClick={() => onMove(1)} aria-label={t("word_search.worlds.move_down")}>
            <ArrowDown />
          </Button>
        </PermissionGuard>
        <Button asChild variant="ghost" size="icon" aria-label={t("common.edit")}>
          <Link href={`/${locale}/word-search/levels/${level.id}/edit`}><Pencil /></Link>
        </Button>
        <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
          <ConfirmDeleteButton message={t("word_search.levels.delete_confirm", { title: a.title })} onConfirm={onDelete} />
        </PermissionGuard>
      </div>
    </div>
  );
}
