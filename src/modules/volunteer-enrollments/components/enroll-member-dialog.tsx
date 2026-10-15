"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import {
  getEnrollMemberSchema,
  type EnrollMemberFormData,
} from "@/modules/volunteer-enrollments/validations";
import { useVolunteerEnrollmentsMutations } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollmentsMutations";

interface EnrollMemberDialogProps {
  opportunityId: string | number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnrollMemberDialog({
  opportunityId,
  open,
  onOpenChange,
}: EnrollMemberDialogProps) {
  const { t } = useTranslation();
  const { createEnrollment } = useVolunteerEnrollmentsMutations();

  const form = useForm<EnrollMemberFormData>({
    resolver: zodResolver(getEnrollMemberSchema(t)),
    defaultValues: { member_id: undefined, notes: "" },
  });

  const onSubmit = async (data: EnrollMemberFormData) => {
    await createEnrollment.mutateAsync({
      volunteer_opportunity_id: Number(opportunityId),
      member_id: data.member_id,
      notes: data.notes || undefined,
    });
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("volunteering.enrollments.dialogs.enroll_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="member_id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="flex flex-col">
                  <FieldLabel htmlFor={field.name}>
                    {t("volunteering.enrollments.dialogs.member_label")}
                  </FieldLabel>
                  <MemberComboboxField
                    type="openField"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    value={field.value ?? null}
                    placeholder={t(
                      "volunteering.enrollments.dialogs.member_placeholder",
                    )}
                    onChange={(value) => field.onChange(value)}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="notes"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("volunteering.enrollments.dialogs.notes_label")}
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    rows={3}
                    {...field}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createEnrollment.isPending}>
              {createEnrollment.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("volunteering.enrollments.dialogs.enroll_submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
