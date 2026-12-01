"use client";

import Link from "next/link";
import { Archive, ArchiveRestore, CheckCircle2, Eye, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrayerRequestModerateAction, PrayerRequestResource } from "../types";

interface Props {
  request: PrayerRequestResource;
  locale: string;
  canEdit: boolean;
  canModerate: boolean;
  onOpenAnswer: (request: PrayerRequestResource) => void;
  onModerate: (id: string, action: PrayerRequestModerateAction) => void;
  t: (key: string) => string;
}

export function PrayerRequestsRowActions({
  request, locale, canEdit, canModerate, onOpenAnswer, onModerate, t,
}: Props) {
  const { status, is_moderated } = request.attributes;

  return (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <Button variant="ghost" size="icon" className="h-8 w-8" asChild title={t("prayer_requests.actions.view")}>
        <Link href={`/${locale}/prayer-requests/${request.id}`}>
          <Eye className="h-4 w-4" />
        </Link>
      </Button>

      {canEdit && status === "active" && (
        <Button
          variant="ghost" size="icon" className="h-8 w-8 text-emerald-600"
          title={t("prayer_requests.actions.mark_answered")}
          onClick={() => onOpenAnswer(request)}
        >
          <CheckCircle2 className="h-4 w-4" />
        </Button>
      )}

      {canModerate && !is_moderated && status !== "archived" && (
        <Button
          variant="ghost" size="icon" className="h-8 w-8 text-blue-600"
          title={t("prayer_requests.actions.approve")}
          onClick={() => onModerate(request.id, "approve")}
        >
          <ShieldCheck className="h-4 w-4" />
        </Button>
      )}

      {canModerate && status !== "archived" && (
        <Button
          variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"
          title={t("prayer_requests.actions.archive")}
          onClick={() => onModerate(request.id, "archive")}
        >
          <Archive className="h-4 w-4" />
        </Button>
      )}

      {canModerate && status === "archived" && (
        <Button
          variant="ghost" size="icon" className="h-8 w-8 text-amber-600"
          title={t("prayer_requests.actions.unarchive")}
          onClick={() => onModerate(request.id, "unarchive")}
        >
          <ArchiveRestore className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
