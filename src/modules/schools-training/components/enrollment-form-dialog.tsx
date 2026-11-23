"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { EnrollmentFormData } from "@/modules/schools-training/validations";
import { CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { EnrollmentFormFields } from "./enrollment-form-fields";

interface EnrollmentFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<EnrollmentFormData>;
  onSubmit: (data: EnrollmentFormData) => Promise<void>;
  selected: CourseEnrollmentResource | null;
  onReset: () => void;
  hideCourseId?: boolean;
  hideTrigger?: boolean;
}

export function EnrollmentFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selected,
  onReset,
  hideCourseId,
  hideTrigger,
}: EnrollmentFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button onClick={onReset} className="gap-2 font-medium">
            <Plus className="size-4" />
            {t("schools.enrollments.new_enrollment")}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {selected ? t("schools.enrollments.edit_enrollment") : t("schools.enrollments.create_enrollment")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {selected ? t("schools.enrollments.edit_description") : t("schools.enrollments.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <EnrollmentFormFields form={form} hideCourseId={hideCourseId} />
          <DialogFooter className="pt-3 border-t gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("common.saving")
                : selected
                  ? t("schools.enrollments.update_enrollment")
                  : t("schools.enrollments.create_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
