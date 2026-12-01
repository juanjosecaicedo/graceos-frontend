"use client";

import { RefObject } from "react";
import { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { FilePickerField, type PickedFile } from "@/components/file-picker";
import { NotificationRecipientsField } from "@/components/notification-recipients-field";
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor";
import { useTranslation } from "@/context/i18n-context";
import { NewsFormData } from "../validations";

interface NewsFormEditorFieldsProps {
  form: UseFormReturn<NewsFormData>;
  selectedFile: PickedFile | null;
  onFileChange: (file: PickedFile | null) => void;
  editorRef: RefObject<RichTextEditorRef | null>;
  onEditorReady: (methods: RichTextEditorRef) => void;
  mode: "create" | "edit";
}

export function NewsFormEditorFields({
  form,
  selectedFile,
  onFileChange,
  editorRef,
  onEditorReady,
  mode,
}: NewsFormEditorFieldsProps) {
  const { t } = useTranslation();
  const watchedChurchId = form.watch("church_id");

  return (
    <>
      <FilePickerField
        label={t("news.form.image_label")}
        value={selectedFile}
        onChange={(file) => {
          onFileChange(file);
          form.setValue("file_id", file?.id ?? null);
        }}
        accept={["image/*"]}
        churchId={watchedChurchId ?? undefined}
      />

      <div className="space-y-2 pt-2 border-t">
        <NotificationRecipientsField form={form} churchId={watchedChurchId} />
      </div>

      <Field data-invalid={Boolean(form.formState.errors.content)}>
        <FieldLabel htmlFor="content">{t("news.form.content_label")}</FieldLabel>
        <RichTextEditor
          ref={editorRef}
          className="border rounded-md"
          onReady={onEditorReady}
          onChange={(_markdown, html) => {
            form.setValue("content", html, { shouldValidate: true });
          }}
        />
        {form.formState.errors.content && (
          <FieldError errors={[form.formState.errors.content]} />
        )}
      </Field>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting
            ? t("news.form.btn_saving")
            : mode === "create"
              ? t("news.form.btn_create")
              : t("news.form.btn_update")}
        </Button>
      </div>
    </>
  );
}

