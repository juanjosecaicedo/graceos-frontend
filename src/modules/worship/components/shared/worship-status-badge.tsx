"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import {
  WorshipAssignmentStatus,
  WorshipAvailabilityStatus,
  WorshipPlanStatus,
} from "../../types";

export function PlanStatusBadge({ status }: { status: WorshipPlanStatus }) {
  const { t } = useTranslation();
  return (
    <Badge variant={status === "published" ? "default" : "secondary"}>
      {t(`worship.status.${status}`)}
    </Badge>
  );
}

export function AssignmentStatusBadge({ status }: { status: WorshipAssignmentStatus }) {
  const { t } = useTranslation();
  const variant =
    status === "accepted"
      ? "default"
      : status === "declined"
        ? "destructive"
        : "secondary";
  return <Badge variant={variant}>{t(`worship.assignment_status.${status}`)}</Badge>;
}

export function AvailabilityBadge({
  status,
  detail,
}: {
  status: WorshipAvailabilityStatus;
  detail?: string | null;
}) {
  const { t } = useTranslation();
  const variant =
    status === "available"
      ? "default"
      : status === "unavailable"
        ? "destructive"
        : "secondary";
  return (
    <Badge variant={variant} title={detail ?? undefined}>
      {t(`worship.availability.${status}`)}
    </Badge>
  );
}
