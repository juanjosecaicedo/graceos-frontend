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
import { useTranslation } from "@/context/i18n-context";
import {
  getRejectEnrollmentSchema,
  type RejectEnrollmentFormData,
} from "@/modules/volunteer-enrollments/validations";
import { useVolunteerEnrollmentsMutations } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollmentsMutations";

interface RejectEnrollmentDialogProps {
  enrollmentId: string | number | null;
  onOpenChange: (open: boolean) => void;
}

export function RejectEnrollmentDialog({
  enrollmentId,
  onOpenChange,
}: RejectEnrollmentDialogProps) {
  const { t } = useTranslation();
  const { rejectEnrollment } = useVolunteerEnrollmentsMutations();

  const form = useForm<RejectEnrollmentFormData>({
    resolver: zodResolver(getRejectEnrollmentSchema(t)),
    defaultValues: { reason: "" },
  });

  const onSubmit = async (data: RejectEnrollmentFormData) => {
    if (!enrollmentId) return;
    await rejectEnrollment.mutateAsync({
      id: enrollmentId,
      reason: data.reason,
    });
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={!!enrollmentId} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("volunteering.enrollments.dialogs.reject_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="reason"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("volunteering.enrollments.dialogs.reason_label")}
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
            <Button
              type="submit"
              variant="destructive"
              disabled={rejectEnrollment.isPending}
            >
              {rejectEnrollment.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t("volunteering.enrollments.dialogs.reject_submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
