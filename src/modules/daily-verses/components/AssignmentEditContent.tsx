"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useDailyVerseAssignment } from "../hooks/useDailyVerseAssignments";
import { useDailyVerseAssignmentMutations } from "../hooks/useDailyVerseAssignmentMutations";

export function AssignmentEditContent({ id }: { id: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { data, isLoading } = useDailyVerseAssignment(id);
  const { update } = useDailyVerseAssignmentMutations();

  const [draftDate, setDraftDate] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | undefined>();

  const assignedDate = draftDate ?? data?.data?.attributes?.assigned_date ?? "";
  const notes = draftNotes ?? data?.data?.attributes?.notes ?? "";

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedDate) {
      setDateError(t("daily_verse.validation.assigned_date_required"));
      return;
    }
    setDateError(undefined);
    try {
      await update.mutateAsync({
        id,
        data: { assigned_date: assignedDate, notes: notes.trim() || undefined },
      });
      router.push(`/${locale}/platform/daily-verses/${id}`);
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, string[]> } }).details;
      if (details?.errors?.assigned_date?.[0]) {
        setDateError(details.errors.assigned_date[0]);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("daily_verse.edit.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field data-invalid={Boolean(dateError)}>
            <FieldLabel htmlFor="assigned_date">
              {t("daily_verse.form.assigned_date")}
            </FieldLabel>
            <Input
              id="assigned_date"
              type="date"
              value={assignedDate}
              onChange={(e) => setDraftDate(e.target.value)}
            />
            {dateError && <FieldError errors={[{ message: dateError }]} />}
          </Field>

          <Field>
            <FieldLabel htmlFor="notes">{t("daily_verse.form.notes")}</FieldLabel>
            <Textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setDraftNotes(e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/${locale}/platform/daily-verses/${id}`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

