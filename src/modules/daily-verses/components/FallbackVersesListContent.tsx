"use client";

import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useFallbackVerseMutations, useFallbackVerses } from "../hooks/useFallbackVerses";

export function FallbackVersesListContent() {
  const { t, locale } = useTranslation();
  const { isSystem, hasPermission } = usePermissions();
  const { data, isLoading } = useFallbackVerses({ perPage: 50 });
  const { remove } = useFallbackVerseMutations();

  const canCreate = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.CREATE) || hasPermission(PERMISSIONS.DAILY_VERSES.SETTINGS);
  const canDelete = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.SETTINGS);
  const items = data?.data ?? [];

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button size="sm" asChild>
            <Link href={`/${locale}/platform/daily-verses/fallback-verses/create`}>
              <Plus className="size-4 mr-1.5" />
              {t("daily_verse.fallback.create_btn")}
            </Link>
          </Button>
        </div>
      )}

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("daily_verse.fallback.title_col")}</TableHead>
                <TableHead>{t("daily_verse.table.reference")}</TableHead>
                <TableHead>{t("daily_verse.fallback.order_col")}</TableHead>
                <TableHead>{t("daily_verse.table.status")}</TableHead>
                <TableHead className="text-right">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    {t("common.loading")}
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    {t("daily_verse.fallback.empty")}
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => {
                const a = item.attributes;
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {a.title || a.formatted_reference}
                    </TableCell>
                    <TableCell>
                      {a.formatted_reference} ({a.bible_version})
                    </TableCell>
                    <TableCell>{a.sort_order}</TableCell>
                    <TableCell>
                      <Badge variant={a.is_active ? "default" : "secondary"}>
                        {a.is_active ? t("common.active") : t("common.inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      {canCreate && (
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/${locale}/platform/daily-verses/fallback-verses/${item.id}/edit`}>
                            <Pencil className="size-4 mr-1" />
                            {t("common.edit")}
                          </Link>
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove.mutate(item.id)}
                          disabled={remove.isPending}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

