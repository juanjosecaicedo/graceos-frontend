"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Copy, Eye, Globe, Lock, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WorshipSongResource } from "../../types";

interface SongColumnsOptions {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
  isShared: boolean;
  canManage: boolean;
  onCopy: (song: WorshipSongResource) => void;
  isCopying: boolean;
}

export function getSongColumns({
  t, locale, isShared, canManage, onCopy, isCopying,
}: SongColumnsOptions): ColumnDef<WorshipSongResource>[] {
  return [
    {
      accessorKey: "title",
      header: t("worship.songs.columns.title"),
      cell: ({ row }) => {
        const a = row.original.attributes;
        return (
          <div>
            <Link href={`/${locale}/worship/songs/${row.original.id}`} className="font-medium hover:underline">
              {a.title}
            </Link>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              {isShared ? a.church_name ?? a.artist ?? "" : a.artist ?? ""}
              {(a.files_count ?? 0) > 0 && (
                <span className="inline-flex items-center gap-0.5" title={t("worship.songs.files.count", { count: a.files_count ?? 0 })}>
                  <Paperclip className="size-3" aria-hidden />{a.files_count}
                </span>
              )}
            </p>
            {a.lyric_match && <p className="mt-0.5 max-w-md truncate text-xs italic text-foreground/80">“{a.lyric_match}”</p>}
          </div>
        );
      },
    },
    {
      accessorKey: "default_key",
      header: t("worship.songs.columns.key"),
      cell: ({ row }) => <Badge variant="outline">{row.original.attributes.default_key}</Badge>,
    },
    {
      accessorKey: "tempo",
      header: t("worship.songs.columns.tempo"),
      cell: ({ row }) => {
        const { tempo, time_signature } = row.original.attributes;
        return (
          <span className="text-sm text-muted-foreground">
            {[tempo ? t("worship.songs.bpm_value", { tempo }) : null, time_signature].filter(Boolean).join(" · ") || "—"}
          </span>
        );
      },
    },
    {
      accessorKey: "visibility",
      header: t("worship.songs.columns.visibility"),
      cell: ({ row }) => {
        const shared = row.original.attributes.visibility === "shared";
        return (
          <Badge variant={shared ? "default" : "secondary"} className="gap-1">
            {shared ? <Globe className="size-3" /> : <Lock className="size-3" />}
            {t(`worship.songs.visibility.${row.original.attributes.visibility}`)}
          </Badge>
        );
      },
    },
    {
      id: "actions_extra",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${locale}/worship/songs/${row.original.id}`}>
              <Eye className="mr-1 size-4" />{t("worship.common.view")}
            </Link>
          </Button>
          {isShared && canManage && (
            <Button variant="outline" size="sm" disabled={isCopying} onClick={() => onCopy(row.original)}>
              <Copy className="mr-1 size-3.5" />{t("worship.songs.actions.copy")}
            </Button>
          )}
        </div>
      ),
    },
  ];
}
