"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DailyChallengeResource } from "../../types";

interface Options {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
}

export function getChallengeColumns({ t, locale }: Options): ColumnDef<DailyChallengeResource>[] {
  return [
    {
      accessorKey: "attributes.challenge_date",
      header: t("daily_challenges.columns.date"),
      cell: ({ row }) => {
        const a = row.original.attributes;
        const date = new Date(`${a.challenge_date}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
        return (
          <div className="flex flex-col">
            <span className="font-medium">{date}</span>
            <span className="text-xs text-muted-foreground">{t("daily_challenges.columns.position", { position: a.position })}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.question",
      header: t("daily_challenges.columns.question"),
      cell: ({ row }) => {
        const a = row.original.attributes;
        const text = a.type === "passage" ? [a.formatted_reference ?? a.question, a.passage_text].filter(Boolean).join(" · ") : a.question;
        return (
          <div className="flex max-w-md flex-col items-start gap-1">
            {a.type === "passage" && <Badge variant="outline">{t("daily_challenges.type.passage")}</Badge>}
            <Link href={`/${locale}/daily-challenges/${row.original.id}`} className="line-clamp-2 hover:underline">{text}</Link>
          </div>
        );
      },
    },
    {
      id: "scope",
      header: t("daily_challenges.columns.scope"),
      cell: ({ row }) => {
        const a = row.original.attributes;
        return a.is_global
          ? <Badge variant="secondary">{t("daily_challenges.scope.global")}</Badge>
          : <Badge variant="outline">{a.church_name ?? t("daily_challenges.scope.church")}</Badge>;
      },
    },
    {
      accessorKey: "attributes.difficulty",
      header: t("daily_challenges.columns.difficulty"),
      cell: ({ row }) => t(`daily_challenges.difficulty.${row.original.attributes.difficulty}`),
    },
    {
      accessorKey: "attributes.status",
      header: t("daily_challenges.columns.status"),
      cell: ({ row }) => {
        const published = row.original.attributes.status === "published";
        return (
          <Badge variant={published ? "default" : "outline"}>
            {t(`daily_challenges.status.${row.original.attributes.status}`)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "attributes.answers_count",
      header: t("daily_challenges.columns.answers"),
      cell: ({ row }) => <span className="tabular-nums">{row.original.attributes.answers_count ?? 0}</span>,
    },
  ];
}
