"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WordSearchWorldResource } from "../../types";
import { ConfirmDeleteButton } from "../shared/confirm-delete-button";
import { WorldStatusBadge } from "../shared/world-status-badge";

interface Props {
  world: WordSearchWorldResource;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy: boolean;
  onMove: (delta: number) => void;
  onDelete: () => void;
}

export function WorldRow({ world, canMoveUp, canMoveDown, busy, onMove, onDelete }: Props) {
  const { t, locale } = useTranslation();
  const a = world.attributes;
  const range = a.first_number ? `${a.first_number}–${a.last_number}` : t("word_search.worlds.no_numbers");

  return (
    <TableRow>
      <TableCell>
        <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]} fallback={<span>{a.position}</span>}>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" disabled={!canMoveUp || busy} onClick={() => onMove(-1)} aria-label={t("word_search.worlds.move_up")}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon" disabled={!canMoveDown || busy} onClick={() => onMove(1)} aria-label={t("word_search.worlds.move_down")}>
              <ArrowDown />
            </Button>
          </div>
        </PermissionGuard>
      </TableCell>
      <TableCell>
        <div className="font-medium">{a.title}</div>
        {a.reference && <div className="text-xs text-muted-foreground">{a.reference}</div>}
      </TableCell>
      <TableCell>
        <div>{t("word_search.worlds.levels_count", { count: a.levels_count ?? 0 })}</div>
        <div className="text-xs text-muted-foreground">{range}</div>
      </TableCell>
      <TableCell className="tabular-nums">
        <div>{a.stars_required > 0 ? `${a.stars_required} ★` : "—"}</div>
        {a.suggested_stars_required !== a.stars_required && (
          <div className="text-xs text-muted-foreground">{t("word_search.stars.suggested_short", { stars: a.suggested_stars_required })}</div>
        )}
      </TableCell>
      <TableCell className="tabular-nums">{a.players_count ?? 0}</TableCell>
      <TableCell><WorldStatusBadge status={a.status} /></TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          <Button asChild variant="ghost" size="icon" aria-label={t("common.edit")}>
            <Link href={`/${locale}/word-search/worlds/${world.id}/edit`}><Pencil /></Link>
          </Button>
          <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
            <ConfirmDeleteButton
              message={t("word_search.worlds.delete_confirm", { title: a.title })}
              disabled={(a.players_count ?? 0) > 0}
              onConfirm={onDelete}
            />
          </PermissionGuard>
        </div>
      </TableCell>
    </TableRow>
  );
}
