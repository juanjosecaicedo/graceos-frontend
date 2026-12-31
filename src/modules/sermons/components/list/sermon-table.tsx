"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { useSermonSummary } from "../../hooks/useSermonSummary";
import type { SermonResource } from "../../types";
import { StatusBadge } from "../status-badge";

const HEAD = "h-11 font-medium text-muted-foreground";

/** Listado para pantallas anchas; en las demás se usa `SermonCards`. */
export function SermonTable({ sermons }: { sermons: SermonResource[] }) {
  const { t } = useTranslation();
  const summarize = useSermonSummary();

  return (
    <div className="hidden overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 lg:block">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${HEAD} pl-4`}>{t("sermons.columns.title")}</TableHead>
            <TableHead className={HEAD}>{t("sermons.columns.series")}</TableHead>
            <TableHead className={HEAD}>{t("sermons.columns.date")}</TableHead>
            <TableHead className={HEAD}>{t("sermons.columns.resources")}</TableHead>
            <TableHead className={`${HEAD} text-right`}>{t("sermons.columns.views")}</TableHead>
            <TableHead className={`${HEAD} pl-6`}>{t("sermons.columns.status")}</TableHead>
            <TableHead><span className="sr-only">{t("sermons.columns.actions")}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sermons.map((sermon) => {
            const { href, action, detail, series, date, resources } = summarize(sermon);
            const { title, views_count, is_published } = sermon.attributes;
            return (
              <TableRow key={sermon.id}>
                <TableCell className="min-w-56 py-3 pl-4 whitespace-normal">
                  <p className="font-semibold">{title}</p>
                  <p className="text-muted-foreground">{detail}</p>
                </TableCell>
                <TableCell className="whitespace-normal">{series}</TableCell>
                <TableCell>{date}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{resources}</TableCell>
                <TableCell className="text-right tabular-nums">{views_count}</TableCell>
                <TableCell className="pl-6"><StatusBadge isPublished={is_published} /></TableCell>
                <TableCell className="pr-3 text-right">
                  <Button asChild variant="ghost"><Link href={href} aria-label={`${action}: ${title}`}>{action}</Link></Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
