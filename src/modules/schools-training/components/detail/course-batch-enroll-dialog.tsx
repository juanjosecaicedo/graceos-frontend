"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BatchEnrollmentFormData } from "@/modules/schools-training/validations";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { Info } from "lucide-react";
import { CourseBatchMemberPicker } from "./course-batch-member-picker";

interface CourseBatchEnrollDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<BatchEnrollmentFormData>;
  onSubmit: (data: BatchEnrollmentFormData) => Promise<void>;
  existingEnrollments: CourseEnrollmentResource[];
  courseName?: string;
  churchId?: number;
}

export function CourseBatchEnrollDialog({
  isOpen, onOpenChange, form, onSubmit, existingEnrollments, courseName, churchId,
}: CourseBatchEnrollDialogProps) {
  const { t } = useTranslation();
  const watchedMembers = useWatch({ control: form.control, name: "member_ids" }) ?? [];
  const count = watchedMembers.length;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-1">
          {courseName && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{courseName}</p>}
          <DialogTitle className="text-xl font-bold">{t("schools.enrollments.batch_title")}</DialogTitle>
          <DialogDescription className="text-xs">{t("schools.enrollments.batch_subtitle")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2 border-t border-border/60">
          <Controller control={form.control} name="member_ids" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("schools.enrollments.members_label")} <span className="text-destructive">*</span></FieldLabel>
              <CourseBatchMemberPicker selectedIds={field.value ?? []} onChange={field.onChange} existingEnrollments={existingEnrollments} churchId={churchId} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Controller control={form.control} name="enrolled_at" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("schools.enrollments.enrolled_at")}</FieldLabel>
                <Input id={field.name} type="date" {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller control={form.control} name="status" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("schools.enrollments.initial_status_label")}</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id={field.name} className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t("schools.status.active")}</SelectItem>
                    <SelectItem value="complete">{t("schools.enrollments.status_complete")}</SelectItem>
                    <SelectItem value="canceled">{t("schools.enrollments.status_canceled")}</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 p-3 text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
            <Info className="size-4 text-blue-700 dark:text-blue-300 shrink-0 mt-0.5" />
            <span>{t("schools.enrollments.auto_progress_info")}</span>
          </div>

          <Controller control={form.control} name="notify_students" render={({ field }) => (
            <div className="rounded-xl border border-border/70 bg-card p-3.5 flex items-center gap-3">
              <Switch id="notify_students" checked={field.value} onCheckedChange={field.onChange} />
              <label htmlFor="notify_students" className="cursor-pointer space-y-0.5 flex-1">
                <p className="text-xs font-bold text-foreground leading-none">{t("schools.enrollments.notify_students_title")}</p>
                <p className="text-[11px] text-muted-foreground">{t("schools.enrollments.notify_students_desc")}</p>
              </label>
            </div>
          )} />

          <DialogFooter className="pt-3 border-t border-border/60 gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">{t("common.cancel")}</Button>
            <Button type="submit" disabled={form.formState.isSubmitting} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">
              {form.formState.isSubmitting ? t("common.saving") : count > 1 ? t("schools.enrollments.enroll_count_btn", { count }) : t("schools.enrollments.enroll_single_btn")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
