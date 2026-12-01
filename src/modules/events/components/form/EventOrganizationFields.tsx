"use client";

import { type RefObject } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";
import { FilePickerField, type PickedFile } from "@/components/file-picker";
import { NotificationRecipientsField } from "@/components/form/notification-recipients-field";
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor";

interface Props {
  form: UseFormReturn<EventFormData>;
  watchedChurchId?: number;
  selectedFile: PickedFile | null;
  onFileSelect: (file: PickedFile | null) => void;
  editorRef: RefObject<RichTextEditorRef | null>;
  onEditorReady: (methods: RichTextEditorRef) => void;
}

export function EventOrganizationFields({
  form,
  watchedChurchId,
  selectedFile,
  onFileSelect,
  editorRef,
  onEditorReady,
}: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <Controller
        control={form.control}
        name="church_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("events.form.church_label")}</FieldLabel>
            <ChruchComboboxField
              type="openField"
              id={field.name}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) => field.onChange(val ? Number(val) : undefined)}
              placeholder={t("events.form.church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <FilePickerField
        label={t("events.form.upload_title")}
        value={selectedFile}
        onChange={onFileSelect}
        accept={["image/*"]}
        churchId={watchedChurchId}
      />

      <NotificationRecipientsField form={form} churchId={watchedChurchId} />

      <Controller
        control={form.control}
        name="description"
        render={({ fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="space-y-2">
            <FieldLabel>{t("events.form.desc_label")}</FieldLabel>
            <RichTextEditor
              ref={editorRef}
              className="border rounded-md"
              onReady={onEditorReady}
              onChange={(_markdown, html) => {
                form.setValue("description", html, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              }}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}
