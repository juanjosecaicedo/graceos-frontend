"use client";

import { useRef } from "react";
import { Control, Controller } from "react-hook-form";
import { cn } from "cn";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  RichTextEditor,
  type RichTextEditorRef,
} from "@/components/rich-editor/rich-text-editor";
import { useTranslation } from "@/context/i18n-context";
import type { CommunicationTemplateFormData } from "@/modules/communication-templates/validations";

interface TemplateContentFieldProps {
  control: Control<CommunicationTemplateFormData>;
  initialContent?: string;
}

export function TemplateContentField({
  control,
  initialContent,
}: TemplateContentFieldProps) {
  const { t } = useTranslation();
  const editorRef = useRef<RichTextEditorRef | null>(null);
  const isReadyRef = useRef(false);
  const initialContentRef = useRef(initialContent);

  const handleEditorReady = (methods: RichTextEditorRef) => {
    const content = initialContentRef.current;
    if (content) {
      if (/<[a-z][\s\S]*>/i.test(content)) {
        methods.injectHTML(content);
      } else {
        methods.injectMarkdown(content);
      }
    }
    isReadyRef.current = true;
  };

  return (
    <Controller
      control={control}
      name="content"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name} className="text-xs font-semibold">
            {t("communication_templates.form.content_label")}
          </FieldLabel>
          <div
            className={cn(
              "rounded-md border overflow-hidden",
              fieldState.invalid && "border-destructive",
            )}
          >
            <RichTextEditor
              ref={editorRef}
              onReady={handleEditorReady}
              onChange={(markdown, html) => {
                if (!isReadyRef.current) return;
                const isEmpty =
                  markdown.trim() === "" &&
                  !/<(img|table|hr|iframe)\b/i.test(html);
                field.onChange(isEmpty ? "" : html);
              }}
            />
          </div>
          <FieldDescription className="text-[11px]">
            {t("communication_templates.form.content_desc")}
          </FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

