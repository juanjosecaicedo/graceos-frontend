"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  MessageSquareWarning,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
  VideoOff,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { cn } from "cn";
import { useDailyVerseAssignment } from "../hooks/useDailyVerseAssignments";
import { useDailyVerseAssignmentMutations } from "../hooks/useDailyVerseAssignmentMutations";
import { useDailyVerseModerationMutations } from "../hooks/useDailyVerseModerationMutations";
import { useSingleDailyVerseStats } from "../hooks/useDailyVerseStats";
import { getAssignmentStatusStyle } from "../utils/status-styles";
import type { ModerationActionMode } from "../validations/moderation";
import { AssignmentStatusTimeline } from "./AssignmentStatusTimeline";
import { DailyVerseCardPreview } from "./DailyVerseCardPreview";
import { DailyVerseStoryPreview } from "./DailyVerseStoryPreview";
import { VerseMetricsPanel } from "./VerseMetricsPanel";
import { VerseModerationDialog } from "./VerseModerationDialog";
import { VerseEngagementSection } from "./engagement/VerseEngagementSection";
import { VerseSummaryCard } from "./engagement/VerseSummaryCard";

export function AssignmentDetailContent({ id }: { id: string }) {
  const { t, locale } = useTranslation();
  const { isSystem, hasPermission } = usePermissions();
  const { data, isLoading } = useDailyVerseAssignment(id);
  const mutations = useDailyVerseAssignmentMutations();
  const moderation = useDailyVerseModerationMutations(id);

  const [actionPanel, setActionPanel] = useState<"none" | "cancel" | "changes">("none");
  const [reasonText, setReasonText] = useState("");
  const [moderationMode, setModerationMode] = useState<ModerationActionMode | null>(null);

  const attrs = data?.data?.attributes;
  const verse = attrs?.daily_verse?.attributes;
  const verseId = attrs?.daily_verse?.id;

  const canStats = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.STATS);
  const { data: statsData } = useSingleDailyVerseStats(verseId, canStats && Boolean(verseId));

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }
  if (!attrs) {
    return <p className="text-sm text-muted-foreground">{t("daily_verse.detail.not_found")}</p>;
  }

  const canAssign = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.ASSIGN);
  const canReassign = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.REASSIGN);
  const canApprove = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.APPROVE);
  const canDelete = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.DELETE);
  const canModerateVideo = canApprove || canDelete;
  const isPublished = attrs.status === "published";
  const isActive = Boolean(attrs.active_date);

  const handleConfirmModeration = async (reason?: string) => {
    if (!verseId || !moderationMode) return;
    if (moderationMode === "delete_verse") {
      await moderation.deleteVerse.mutateAsync({ dailyVerseId: verseId, reason });
    } else {
      await moderation.removeVideo.mutateAsync({ dailyVerseId: verseId, reason });
    }
  };

  const handleConfirmPanel = async () => {
    if (actionPanel === "cancel") {
      await mutations.cancel.mutateAsync({ id, reason: reasonText.trim() || undefined });
    } else if (actionPanel === "changes" && reasonText.trim()) {
      await mutations.requestChanges.mutateAsync({ id, reason: reasonText.trim() });
    }
    setActionPanel("none");
    setReasonText("");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle>{attrs.assigned_date}</CardTitle>
              <Badge variant="outline" className={cn(getAssignmentStatusStyle(attrs.status))}>
                {attrs.status_label}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {attrs.member_name} {attrs.member_church_name ? `· ${attrs.member_church_name}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canAssign && attrs.status === "scheduled" && (
              <Button size="sm" variant="outline" onClick={() => mutations.notify.mutate(id)}>
                <Bell className="size-4 mr-1.5" />
                {t("daily_verse.actions.notify")}
              </Button>
            )}
            {canAssign && ["notified", "accepted", "changes_requested", "submitted", "expired", "scheduled"].includes(attrs.status) && (
              <Button
                size="sm"
                variant="outline"
                disabled={mutations.resendLink.isPending}
                onClick={() => mutations.resendLink.mutate(id)}
              >
                <Send className="size-4 mr-1.5" />
                {t("daily_verse.actions.resend_link")}
              </Button>
            )}
            {canAssign && (isActive || attrs.status === "expired") && !isPublished && (
              <Button size="sm" variant="outline" asChild>
                <Link href={`/${locale}/platform/daily-verses/${id}/edit`}>
                  <Pencil className="size-4 mr-1.5" />
                  {t("common.edit")}
                </Link>
              </Button>
            )}
            {canReassign && !isPublished && (
              <Button size="sm" variant="outline" asChild>
                <Link href={`/${locale}/platform/daily-verses/${id}/reassign`}>
                  <RefreshCw className="size-4 mr-1.5" />
                  {t("daily_verse.actions.reassign")}
                </Link>
              </Button>
            )}
            {canApprove && attrs.status === "submitted" && (
              <>
                <Button size="sm" onClick={() => mutations.approve.mutate({ id })}>
                  <CheckCircle2 className="size-4 mr-1.5" />
                  {t("daily_verse.actions.approve")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActionPanel(actionPanel === "changes" ? "none" : "changes")}
                >
                  <MessageSquareWarning className="size-4 mr-1.5" />
                  {t("daily_verse.actions.request_changes")}
                </Button>
              </>
            )}
            {canApprove && (attrs.status === "submitted" || attrs.status === "approved") && (
              <Button size="sm" variant="secondary" onClick={() => mutations.publish.mutate(id)}>
                <Send className="size-4 mr-1.5" />
                {t("daily_verse.actions.publish")}
              </Button>
            )}
            {canAssign && isActive && !isPublished && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setActionPanel(actionPanel === "cancel" ? "none" : "cancel")}
              >
                <XCircle className="size-4 mr-1.5" />
                {t("common.cancel")}
              </Button>
            )}
            {canDelete && verseId && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setModerationMode("delete_verse")}
              >
                <Trash2 className="size-4 mr-1.5" />
                {t("daily_verse.actions.delete_verse")}
              </Button>
            )}
          </div>
        </CardHeader>

        {actionPanel !== "none" && (
          <CardContent className="border-t pt-4 space-y-3">
            <p className="text-sm font-medium">
              {actionPanel === "changes"
                ? t("daily_verse.detail.request_changes_prompt")
                : t("daily_verse.detail.cancel_prompt")}
            </p>
            <Textarea
              rows={3}
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder={t("daily_verse.detail.reason_placeholder")}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setActionPanel("none")}>
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={actionPanel === "cancel" ? "destructive" : "default"}
                disabled={actionPanel === "changes" && !reasonText.trim()}
                onClick={handleConfirmPanel}
              >
                {t("common.confirm")}
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {verse && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.detail.card_preview")}</CardTitle>
              </CardHeader>
              <CardContent>
                <DailyVerseCardPreview
                  verseText={verse.verse_text}
                  reference={verse.formatted_reference}
                  bibleVersion={verse.bible_version}
                  memberName={attrs.member_name}
                  churchName={attrs.member_church_name}
                  backgroundType={verse.theme_background_type}
                  backgroundColor={verse.theme_background_color}
                  gradientEndColor={verse.theme_background_gradient_end}
                  textColor={verse.theme_text_color}
                  font={verse.theme_font}
                  alignment={verse.theme_alignment}
                />
              </CardContent>
            </Card>

            {verse.video_url && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="text-base">{t("daily_verse.detail.video_player")}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{verse.video_transcode_status}</Badge>
                    {canModerateVideo && verseId && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setModerationMode("remove_video")}
                      >
                        <VideoOff className="size-4 mr-1.5" />
                        {t("daily_verse.actions.remove_video")}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <video
                    src={verse.video_url}
                    poster={verse.thumbnail_url ?? undefined}
                    controls
                    className="w-full max-h-96 rounded-lg bg-black"
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.detail.story_preview")}</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <DailyVerseStoryPreview
                  verseText={verse.verse_text}
                  reference={verse.formatted_reference}
                  bibleVersion={verse.bible_version}
                  memberName={attrs.member_name}
                  churchName={attrs.member_church_name}
                  videoUrl={verse.video_url}
                  thumbnailUrl={verse.thumbnail_url}
                  backgroundType={verse.theme_background_type}
                  backgroundColor={verse.theme_background_color}
                  gradientEndColor={verse.theme_background_gradient_end}
                  textColor={verse.theme_text_color}
                  font={verse.theme_font}
                  alignment={verse.theme_alignment}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {statsData?.data && (
        <VerseMetricsPanel
          views={statsData.data.views}
          byChurch={statsData.data.by_church}
        />
      )}

      {verseId && isPublished && (
        <VerseEngagementSection
          dailyVerseId={verseId}
          summaryHtml={verse?.has_summary ? verse.summary_html : null}
          stats={statsData?.data}
          canModerate={canApprove}
        />
      )}

      {verseId && !isPublished && verse?.has_summary && verse.summary_html && (
        <VerseSummaryCard html={verse.summary_html} />
      )}

      <AssignmentStatusTimeline
        logs={(attrs.status_logs ?? []).map((log) => log)}
      />

      <VerseModerationDialog
        mode={moderationMode}
        isPending={moderation.deleteVerse.isPending || moderation.removeVideo.isPending}
        onClose={() => setModerationMode(null)}
        onConfirm={handleConfirmModeration}
      />
    </div>
  );
}
