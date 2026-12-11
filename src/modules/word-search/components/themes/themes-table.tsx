"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWordSearchThemes } from "../../hooks/useWordSearchQueries";
import { useWordSearchThemeMutations } from "../../hooks/useWordSearchThemeMutations";
import { ConfirmDeleteButton } from "../shared/confirm-delete-button";

/** The theme bank automatic levels are built from. */
export function ThemesTable() {
  const { t, locale } = useTranslation();
  const { data: themes, isLoading } = useWordSearchThemes();
  const { destroy } = useWordSearchThemeMutations();

  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (!themes?.length) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>{t("word_search.themes.empty_title")}</EmptyTitle>
          <EmptyDescription>{t("word_search.themes.empty_description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table className="min-w-[680px]">
        <TableHeader>
          <TableRow>
            <TableHead>{t("word_search.themes.theme")}</TableHead>
            <TableHead>{t("word_search.themes.words")}</TableHead>
            <TableHead>{t("word_search.themes.auto_levels")}</TableHead>
            <TableHead>{t("word_search.worlds.status")}</TableHead>
            <TableHead><span className="sr-only">{t("word_search.worlds.actions")}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {themes.map((theme) => (
            <TableRow key={theme.id}>
              <TableCell>
                <div className="font-medium">{theme.attributes.title}</div>
                {theme.attributes.reference && <div className="text-xs text-muted-foreground">{theme.attributes.reference}</div>}
              </TableCell>
              <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                {theme.attributes.words.map((w) => w.display).join(" · ")}
              </TableCell>
              <TableCell className="tabular-nums">{theme.attributes.levels_count ?? 0}</TableCell>
              <TableCell>
                <Badge variant={theme.attributes.is_active ? "default" : "secondary"}>
                  {t(theme.attributes.is_active ? "word_search.themes.active" : "word_search.themes.inactive")}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button asChild variant="ghost" size="icon" aria-label={t("common.edit")}>
                    <Link href={`/${locale}/word-search/themes/${theme.id}/edit`}><Pencil /></Link>
                  </Button>
                  <PermissionGuard permissions={[PERMISSIONS.WORD_SEARCH.MANAGE]}>
                    <ConfirmDeleteButton
                      message={t("word_search.themes.delete_confirm", { title: theme.attributes.title })}
                      onConfirm={() => destroy.mutate(theme.id)}
                    />
                  </PermissionGuard>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
