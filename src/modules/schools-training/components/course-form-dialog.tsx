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
import { Plus, GraduationCap, Sparkles } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { CourseFormData } from "@/modules/schools-training/validations";
import { CourseResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { CourseFormFields } from "./course-form-fields";

interface CourseFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<CourseFormData>;
  onSubmit: (data: CourseFormData) => Promise<void>;
  selected: CourseResource | null;
  onReset: () => void;
  hideTrigger?: boolean;
}

export function CourseFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selected,
  onReset,
  hideTrigger = false,
}: CourseFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button onClick={onReset} className="gap-2 font-medium rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white">
            <Plus className="size-4" />
            {t("schools.form.new_course")}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                {selected ? t("schools.form.edit_course") : t("schools.form.create_course")}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {selected ? t("schools.form.edit_description") : t("schools.form.create_description")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CourseFormFields key={selected?.id ?? "new"} form={form} initialTutors={selected?.attributes.tutors ?? []} initialThumbnail={selected?.attributes.thumbnail_file ?? null} />
          <DialogFooter className="pt-3 border-t gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting} className="gap-2">
              <Sparkles className="size-4" />
              {form.formState.isSubmitting
                ? t("schools.form.saving")
                : selected
                  ? t("schools.form.update_course")
                  : t("schools.form.create_course_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
