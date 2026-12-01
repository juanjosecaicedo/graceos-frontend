"use client";

import Link from "next/link";
import { Eye, Pencil, RefreshCw, Send } from "lucide-react";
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
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import type { DailyVerseAssignmentResource } from "../types";
import { useDailyVerseAssignmentMutations } from "../hooks/useDailyVerseAssignmentMutations";
import { getAssignmentStatusStyle } from "../utils/status-styles";

interface Props {
  assignments: DailyVerseAssignmentResource[];
  canAssign: boolean;
  canReassign: boolean;
  isLoading: boolean;
}

export function AssignmentsListView({
  assignments,
  canAssign,
  canReassign,
  isLoading,
}: Props) {
  const { t, locale } = useTranslation();
  const mutations = useDailyVerseAssignmentMutations();

  return (
    <Card>
      <CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("daily_verse.table.date")}</TableHead>
              <TableHead>{t("daily_verse.table.member")}</TableHead>
              <TableHead>{t("daily_verse.table.church")}</TableHead>
              <TableHead>{t("daily_verse.table.status")}</TableHead>
              <TableHead>{t("daily_verse.table.reference")}</TableHead>
              <TableHead className="text-right">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {t("common.loading")}
                </TableCell>
              </TableRow>
            )}
            {!isLoading && assignments.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {t("daily_verse.list.empty")}
                </TableCell>
              </TableRow>
            )}
            {assignments.map((item) => {
              const attrs = item.attributes;
              const verseAttrs = attrs.daily_verse?.attributes;
              const isPublished = attrs.status === "published";

              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium whitespace-nowrap">
                    {attrs.assigned_date}
                  </TableCell>
                  <TableCell>{attrs.member_name ?? "—"}</TableCell>
                  <TableCell>{attrs.member_church_name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(getAssignmentStatusStyle(attrs.status))}
                    >
                      {attrs.status_label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {verseAttrs ? `${verseAttrs.formatted_reference} (${verseAttrs.bible_version})` : "—"}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap space-x-1">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/${locale}/platform/daily-verses/${item.id}`}>
                        <Eye className="size-4 mr-1" />
                        {t("daily_verse.actions.view")}
                      </Link>
                    </Button>
                    {canAssign && ["notified", "accepted", "changes_requested", "submitted", "expired", "scheduled"].includes(attrs.status) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={mutations.resendLink.isPending}
                        onClick={() => mutations.resendLink.mutate(item.id)}
                        title={t("daily_verse.actions.resend_link")}
                      >
                        <Send className="size-4 mr-1" />
                        {t("daily_verse.actions.resend_link")}
                      </Button>
                    )}
                    {canAssign && !isPublished && (attrs.active_date || attrs.status === "expired") && (
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/${locale}/platform/daily-verses/${item.id}/edit`}>
                          <Pencil className="size-4 mr-1" />
                          {t("common.edit")}
                        </Link>
                      </Button>
                    )}
                    {canReassign && !isPublished && (
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/${locale}/platform/daily-verses/${item.id}/reassign`}>
                          <RefreshCw className="size-4 mr-1" />
                          {t("daily_verse.actions.reassign")}
                        </Link>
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
  );
}
