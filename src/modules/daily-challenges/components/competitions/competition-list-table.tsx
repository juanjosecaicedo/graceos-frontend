"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { cn } from "cn";
import { GroupCompetitionResource } from "../../types";
import { CompetitionDeleteButton } from "./competition-delete-button";
import { CompetitionStatusBadge } from "./competition-status-badge";

const COLUMNS = ["name", "church", "period", "groups", "leader", "status", "actions"] as const;

interface Props {
  competitions: GroupCompetitionResource[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

/** Every competition; choosing one shows its table of cells below. */
export function CompetitionListTable({ competitions, selectedId, onSelect }: Props) {
  const { t, locale } = useTranslation();
  const date = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

  return (
    <Card className="overflow-x-auto py-0">
      <Table className="min-w-[860px]">
        <TableHeader>
          <TableRow>
            {COLUMNS.map((c) => <TableHead key={c}>{t(`daily_challenges.competitions.columns.${c}`)}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {competitions.map(({ id, attributes: c }) => (
            <TableRow key={id} className={cn(id === selectedId && "bg-muted/50")}>
              <TableCell>
                <button type="button" className="font-medium underline-offset-4 hover:underline" onClick={() => onSelect(id)}>
                  {c.name}
                </button>
              </TableCell>
              <TableCell>{c.church_name}</TableCell>
              <TableCell>{`${date(c.starts_on)} – ${date(c.ends_on)}`}</TableCell>
              <TableCell className="tabular-nums">{c.groups_count ?? "—"}</TableCell>
              <TableCell>{c.winner_name ?? (c.leader ? `${c.leader.name} · ${c.leader.score}` : "—")}</TableCell>
              <TableCell><CompetitionStatusBadge status={c.status} /></TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.EDIT]}>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/${locale}/daily-challenges/competitions/${id}/edit`} aria-label={t("daily_challenges.competitions.edit_aria", { name: c.name })}>
                        <Pencil />
                      </Link>
                    </Button>
                  </PermissionGuard>
                  <PermissionGuard permissions={[PERMISSIONS.DAILY_CHALLENGES.DELETE]}>
                    <CompetitionDeleteButton id={id} name={c.name} />
                  </PermissionGuard>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
