"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  courseName?: string;
  nextOrder?: number;
  enrolledCount?: number;
}

export function LessonFormDialog({
  isOpen, onOpenChange, form, onSubmit, selected, onReset,
  hideCourseId, hideTrigger, churchId, courseName, nextOrder = 1, enrolledCount = 0,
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
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-1">
          {courseName && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{courseName}</p>}
          <DialogTitle className="text-xl font-bold">
            {selected ? t("schools.lessons.edit_lesson") : t("schools.lessons.modal_new_title")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {selected ? t("schools.lessons.edit_description") : t("schools.lessons.modal_new_subtitle", { number: nextOrder })}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2 border-t border-border/60">
          <LessonFormFields
            form={form}
            hideCourseId={hideCourseId}
            churchId={churchId}
            selected={selected}
            maxOrder={nextOrder}
            enrolledCount={enrolledCount}
          />
          <DialogFooter className="pt-3 border-t border-border/60 gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">
              {form.formState.isSubmitting
                ? t("common.saving")
                : selected
                  ? t("schools.lessons.update_lesson")
                  : t("schools.lessons.create_lesson_btn")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
