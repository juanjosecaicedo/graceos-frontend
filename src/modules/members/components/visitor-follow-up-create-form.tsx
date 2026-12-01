"use client";

import { useEffect, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useVisitorFollowUpsMutations } from "@/modules/members/hooks/useVisitorFollowUpsMutations";
import { useTranslation } from "@/context/i18n-context";
import type { VisitorFollowUpResource } from "@/modules/members/types/members";
import { getVisitorFollowUpSchema, type VisitorFollowUpFormValues } from "../validations/visitorValidation";
import { VisitorFollowUpFormFields } from "./visitor-follow-up-form-fields";

interface Props {
  memberId: string | number;
  churchId?: number | null;
  editingFollowUp?: VisitorFollowUpResource | null;
  onCancelEdit?: () => void;
}

const getInitialValues = (item?: VisitorFollowUpResource | null): VisitorFollowUpFormValues => ({
  followed_by: item?.attributes.followed_by ?? 0,
  followup_date: item?.attributes.followup_date ?? new Date().toISOString().split("T")[0],
  next_followup_date: item?.attributes.next_followup_date ?? "",
  method: item?.attributes.method ?? "phone_call",
  outcome: item?.attributes.outcome ?? "interested",
  notes: item?.attributes.notes ?? "",
});

export function VisitorFollowUpCreateForm({ memberId, churchId, editingFollowUp, onCancelEdit }: Props) {
  const { t } = useTranslation();
  const { create, update } = useVisitorFollowUpsMutations(memberId);
  const schema = useMemo(() => getVisitorFollowUpSchema(t), [t]);

  const form = useForm<VisitorFollowUpFormValues>({
    resolver: zodResolver(schema) as Resolver<VisitorFollowUpFormValues>,
    defaultValues: getInitialValues(editingFollowUp),
  });

  useEffect(() => {
    form.reset(getInitialValues(editingFollowUp));
  }, [editingFollowUp, form]);

  const isSubmitting = create.isPending || update.isPending;

  const onSubmit = async (values: VisitorFollowUpFormValues) => {
    const payload = {
      followed_by: values.followed_by,
      followup_date: values.followup_date,
      method: values.method,
      outcome: values.outcome,
      notes: values.notes || undefined,
      next_followup_date: values.next_followup_date || undefined,
    };
    if (editingFollowUp) {
      await update.mutateAsync({ id: editingFollowUp.id, ...payload });
      onCancelEdit?.();
    } else {
      await create.mutateAsync(payload);
      form.reset(getInitialValues(null));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {editingFollowUp ? t("members.visitors.follow_ups.form.edit_title") : t("members.visitors.follow_ups.form.title")}
        </CardTitle>
        <CardDescription>{t("members.visitors.follow_ups.form.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <VisitorFollowUpFormFields form={form} churchId={churchId} />
          <div className="flex justify-end gap-2">
            {editingFollowUp && (
              <Button type="button" variant="outline" onClick={onCancelEdit}>{t("members.visitors.form.cancel")}</Button>
            )}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? t("members.visitors.follow_ups.form.saving")
                : editingFollowUp
                  ? t("members.visitors.follow_ups.form.update")
                  : t("members.visitors.follow_ups.form.save")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
