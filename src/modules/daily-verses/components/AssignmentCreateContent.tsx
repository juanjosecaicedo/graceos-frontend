"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useDailyVerseAssignmentMutations } from "../hooks/useDailyVerseAssignmentMutations";
import { validateAssignmentForm } from "../utils/validation";
import { GlobalMemberSuggestionPicker } from "./GlobalMemberSuggestionPicker";

export function AssignmentCreateContent() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { create } = useDailyVerseAssignmentMutations();

  const queryDate = searchParams.get("date");
  const [assignedDate, setAssignedDate] = useState(
    queryDate ?? new Date().toISOString().slice(0, 10),
  );
  const [memberId, setMemberId] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [notifyImmediately, setNotifyImmediately] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (queryDate) {
      setAssignedDate(queryDate);
    }
  }, [queryDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formErrors = validateAssignmentForm(
      { assigned_date: assignedDate, member_id: memberId },
      t,
    );
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setErrors({});
    try {
      const res = await create.mutateAsync({
        assigned_date: assignedDate,
        member_id: memberId!,
        notes: notes.trim() || undefined,
        notify_immediately: notifyImmediately,
      });
      router.push(`/${locale}/platform/daily-verses/${res.data.id}`);
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, string[]> } }).details;
      if (details?.errors) {
        const mapped: Record<string, string> = {};
        Object.entries(details.errors).forEach(([k, v]) => {
          if (v?.[0]) mapped[k] = v[0];
        });
        setErrors(mapped);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>{t("daily_verse.create.section_details")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field data-invalid={Boolean(errors.assigned_date)}>
            <FieldLabel htmlFor="assigned_date">
              {t("daily_verse.form.assigned_date")}
            </FieldLabel>
            <Input
              id="assigned_date"
              type="date"
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
            />
            {errors.assigned_date && (
              <FieldError errors={[{ message: errors.assigned_date }]} />
            )}
          </Field>

          <div className="space-y-2">
            <FieldLabel>
              {t("daily_verse.form.member")}
              {selectedName ? ` — ${selectedName}` : ""}
            </FieldLabel>
            <GlobalMemberSuggestionPicker
              selectedMemberId={memberId}
              onSelect={(member) => {
                setMemberId(Number(member.id));
                setSelectedName(
                  `${member.attributes.full_name} (${member.attributes.church_name ?? ""})`,
                );
              }}
              error={errors.member_id}
            />
          </div>

          <Field>
            <FieldLabel htmlFor="notes">{t("daily_verse.form.notes")}</FieldLabel>
            <Textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("daily_verse.form.notes_placeholder")}
            />
          </Field>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={notifyImmediately}
              onCheckedChange={(checked) => setNotifyImmediately(Boolean(checked))}
            />
            <span>{t("daily_verse.form.notify_immediately")}</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/${locale}/platform/daily-verses`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending
                ? t("common.saving")
                : t("daily_verse.actions.save_assignment")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

