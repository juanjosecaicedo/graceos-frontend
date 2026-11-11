"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useDailyVerseAssignment } from "../hooks/useDailyVerseAssignments";
import { useDailyVerseAssignmentMutations } from "../hooks/useDailyVerseAssignmentMutations";
import { GlobalMemberSuggestionPicker } from "./GlobalMemberSuggestionPicker";

export function AssignmentReassignContent({ id }: { id: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { data, isLoading } = useDailyVerseAssignment(id);
  const { reassign } = useDailyVerseAssignmentMutations();

  const [memberId, setMemberId] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [notifyImmediately, setNotifyImmediately] = useState(true);
  const [memberError, setMemberError] = useState<string | undefined>();

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  const attrs = data?.data?.attributes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId) {
      setMemberError(t("daily_verse.validation.member_required"));
      return;
    }
    setMemberError(undefined);
    const res = await reassign.mutateAsync({
      id,
      member_id: memberId,
      reason: reason.trim() || undefined,
      notify_immediately: notifyImmediately,
    });
    router.push(`/${locale}/platform/daily-verses/${res.data.id}`);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("daily_verse.reassign.title")}</CardTitle>
          {attrs && (
            <CardDescription>
              {t("daily_verse.reassign.subtitle", {
                date: attrs.assigned_date,
                member: attrs.member_name ?? "—",
              })}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <FieldLabel>{t("daily_verse.reassign.new_member")}</FieldLabel>
            <GlobalMemberSuggestionPicker
              selectedMemberId={memberId}
              onSelect={(m) => setMemberId(Number(m.id))}
              error={memberError}
            />
          </div>

          <Field>
            <FieldLabel htmlFor="reason">{t("daily_verse.reassign.reason")}</FieldLabel>
            <Textarea
              id="reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("daily_verse.reassign.reason_placeholder")}
            />
          </Field>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={notifyImmediately}
              onCheckedChange={(checked) => setNotifyImmediately(Boolean(checked))}
            />
            <span>{t("daily_verse.form.notify_immediately")}</span>
          </label>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/${locale}/platform/daily-verses/${id}`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={reassign.isPending}>
              {reassign.isPending
                ? t("common.saving")
                : t("daily_verse.actions.confirm_reassign")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

