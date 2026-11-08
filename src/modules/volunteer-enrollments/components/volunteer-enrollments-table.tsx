"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VolunteerEnrollmentResource } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { VolunteerEnrollmentsRow } from "./volunteer-enrollments-row";

interface VolunteerEnrollmentsTableProps {
  enrollments: VolunteerEnrollmentResource[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onWithdraw: (id: string) => void;
  onDelete: (id: string) => void;
}

export function VolunteerEnrollmentsTable({
  enrollments,
  onApprove,
  onReject,
  onWithdraw,
  onDelete,
}: VolunteerEnrollmentsTableProps) {
  const { t } = useTranslation();

  if (enrollments.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          {t("volunteering.enrollments.empty")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("volunteering.enrollments.columns.member")}</TableHead>
            <TableHead>{t("volunteering.enrollments.columns.status")}</TableHead>
            <TableHead>{t("volunteering.enrollments.columns.enrolled_at")}</TableHead>
            <TableHead>{t("volunteering.enrollments.columns.notes")}</TableHead>
            <TableHead className="text-right">{t("volunteering.enrollments.columns.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {enrollments.map((enrollment) => (
            <VolunteerEnrollmentsRow
              key={enrollment.id}
              enrollment={enrollment}
              onApprove={onApprove}
              onReject={onReject}
              onWithdraw={onWithdraw}
              onDelete={onDelete}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

