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
import { LessonFormData } from "@/modules/schools-training/validations";
import { CourseLessonResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { LessonFormFields } from "./lesson-form-fields";

interface LessonFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<LessonFormData>;
  onSubmit: (data: LessonFormData) => Promise<void>;
  selected: CourseLessonResource | null;
  onReset: () => void;
  hideCourseId?: boolean;
  hideTrigger?: boolean;
  churchId?: number;
}

export function LessonFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selected,
  onReset,
  hideCourseId,
  hideTrigger,
  churchId,
}: LessonFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button onClick={onReset} className="gap-2 font-medium">
            <Plus className="size-4" />
            {t("schools.lessons.new_lesson")}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {selected ? t("schools.lessons.edit_lesson") : t("schools.lessons.create_lesson")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {selected ? t("schools.lessons.edit_description") : t("schools.lessons.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <LessonFormFields form={form} hideCourseId={hideCourseId} churchId={churchId} selected={selected} />
          <DialogFooter className="pt-3 border-t gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("common.saving")
                : selected
                  ? t("schools.lessons.update_lesson")
                  : t("schools.lessons.create_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
