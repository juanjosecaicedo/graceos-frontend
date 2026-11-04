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
import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { LessonFormData } from "@/modules/schools-training/validations";
import { CourseLessonResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";

interface LessonFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<LessonFormData>;
  onSubmit: (data: LessonFormData) => Promise<void>;
  selected: CourseLessonResource | null;
  onReset: () => void;
}

export function LessonFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selected,
  onReset,
}: LessonFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          {t('schools.lessons.new_lesson')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selected ? t('schools.lessons.edit_lesson') : t('schools.lessons.create_lesson')}
          </DialogTitle>
          <DialogDescription>
            {selected
              ? t('schools.lessons.edit_description')
              : t('schools.lessons.create_description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t('schools.lessons.name_label')}
                </FieldLabel>
                <Input
                  id={field.name}
                  placeholder={t('schools.lessons.name_placeholder')}
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="course_id"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('schools.lessons.course_id_label')}</FieldLabel>
                <Input
                  id={field.name}
                  type="number"
                  placeholder={t('schools.lessons.course_id_placeholder')}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === "" ? undefined : parseInt(e.target.value),
                    )
                  }
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="content"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('schools.lessons.content_label')}</FieldLabel>
                <Textarea
                  id={field.name}
                  placeholder={t('schools.lessons.content_placeholder')}
                  className="resize-none"
                  rows={4}
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="order"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t('schools.lessons.order_label')}</FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    min={1}
                    placeholder={t('schools.lessons.order_placeholder')}
                    aria-invalid={fieldState.invalid}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === "" ? undefined : parseInt(e.target.value),
                      )
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="duration_minutes"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t('schools.lessons.duration_label')}</FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    min={1}
                    placeholder={t('schools.lessons.duration_placeholder')}
                    aria-invalid={fieldState.invalid}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === "" ? undefined : parseInt(e.target.value),
                      )
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="video_url"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('schools.lessons.video_label')}</FieldLabel>
                <Input
                  id={field.name}
                  placeholder={t('schools.lessons.video_placeholder')}
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="is_published"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch
                  id="is_published"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FieldLabel htmlFor="is_published" className="cursor-pointer">
                  {t('schools.lessons.published')}
                </FieldLabel>
              </div>
            )}
          />

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              className="ml-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t('common.saving')
                : selected
                  ? t('schools.lessons.update_lesson')
                  : t('schools.lessons.create_button')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
