"use client";

import { Archive, ArchiveRestore, CheckCircle2, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PrayerRequestModerateAction, PrayerRequestResource } from "../types";

interface Props {
  request: PrayerRequestResource;
  canEdit: boolean;
  canModerate: boolean;
  canDelete: boolean;
  isMutating: boolean;
  onOpenAnswer: () => void;
  onModerate: (action: PrayerRequestModerateAction) => void;
  onDelete: () => void;
  formatDate: (val: string | null | undefined) => string;
  t: (key: string) => string;
}

export function PrayerRequestDetailSidebar({
  request, canEdit, canModerate, canDelete, isMutating,
  onOpenAnswer, onModerate, onDelete, formatDate, t,
}: Props) {
  const { status, is_moderated, moderated_at, created_at, updated_at, church } = request.attributes;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("prayer_requests.detail.actions_title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {canEdit && status === "active" && (
            <Button className="w-full justify-start" onClick={onOpenAnswer} disabled={isMutating}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {t("prayer_requests.actions.mark_answered")}
            </Button>
          )}
          {canModerate && !is_moderated && status !== "archived" && (
            <Button variant="outline" className="w-full justify-start" onClick={() => onModerate("approve")} disabled={isMutating}>
              <ShieldCheck className="h-4 w-4 mr-2" />
              {t("prayer_requests.actions.approve")}
            </Button>
          )}
          {canModerate && status !== "archived" && (
            <Button variant="outline" className="w-full justify-start" onClick={() => onModerate("archive")} disabled={isMutating}>
              <Archive className="h-4 w-4 mr-2" />
              {t("prayer_requests.actions.archive")}
            </Button>
          )}
          {canModerate && status === "archived" && (
            <Button variant="outline" className="w-full justify-start" onClick={() => onModerate("unarchive")} disabled={isMutating}>
              <ArchiveRestore className="h-4 w-4 mr-2" />
              {t("prayer_requests.actions.unarchive")}
            </Button>
          )}
          {canDelete && (
            <Button variant="destructive" className="w-full justify-start" onClick={onDelete} disabled={isMutating}>
              <Trash2 className="h-4 w-4 mr-2" />
              {t("prayer_requests.actions.delete")}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("prayer_requests.detail.metadata_title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {church?.name && (
            <div><span className="text-muted-foreground">{t("prayer_requests.detail.church_label")}: </span><span className="font-medium">{church.name}</span></div>
          )}
          <div><span className="text-muted-foreground">{t("prayer_requests.detail.created_at_label")}: </span><span className="font-medium">{formatDate(created_at)}</span></div>
          <div><span className="text-muted-foreground">{t("prayer_requests.detail.updated_at_label")}: </span><span className="font-medium">{formatDate(updated_at)}</span></div>
          {moderated_at && (
            <div><span className="text-muted-foreground">{t("prayer_requests.detail.moderated_at_label")}: </span><span className="font-medium">{formatDate(moderated_at)}</span></div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
