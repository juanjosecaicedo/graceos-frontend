"use client";

import { RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { AssessmentMemberResult } from "../../types";

interface Props {
  members: AssessmentMemberResult[];
  canReset: boolean;
  onReset: (member: AssessmentMemberResult) => void;
}

/** Grade of each member, best attempt first, with the option to give an attempt back. */
export function AssessmentResultsMembers({ members, canReset, onReset }: Props) {
  const { t, locale } = useTranslation();
  if (members.length === 0) {
    return <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{t("schools.assessments.results.empty")}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("schools.assessments.results.member")}</TableHead>
            <TableHead>{t("schools.assessments.results.best")}</TableHead>
            <TableHead>{t("schools.assessments.results.attempts")}</TableHead>
            <TableHead>{t("schools.assessments.results.status")}</TableHead>
            <TableHead>{t("schools.assessments.results.last_date")}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.member_id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <UserAvatar name={m.member_name} color={m.member_color ?? undefined} avatar={m.member_avatar_url ?? undefined} className="size-8" />
                  <span className="font-medium">{m.member_name}</span>
                </div>
              </TableCell>
              <TableCell className="tabular-nums font-semibold">{m.best_score !== null ? `${m.best_score}%` : "—"}</TableCell>
              <TableCell className="tabular-nums">{t("schools.assessments.results.attempts_value", { used: m.attempts_used, left: m.attempts_left })}</TableCell>
              <TableCell>
                <Badge variant={m.passed ? "default" : "secondary"}>
                  {m.passed ? t("schools.assessments.results.status_passed") : t("schools.assessments.results.status_failed")}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {m.last_submitted_at ? new Date(m.last_submitted_at).toLocaleDateString(locale) : "—"}
              </TableCell>
              <TableCell className="text-right">
                {canReset && !m.passed && m.attempts_left === 0 && (
                  <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => onReset(m)}>
                    <RotateCcw className="size-4" />
                    {t("schools.assessments.results.reset")}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
