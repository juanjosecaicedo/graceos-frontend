"use client";

import { Control, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/rich-editor/rich-text-editor";
import { useTranslation } from "@/context/i18n-context";
import type { PastorFormData } from "@/modules/pastors/validations";

interface Props {
  control: Control<PastorFormData>;
}

export function PastorAdditionalSection({ control }: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {t("pastors.form.additional_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Controller
          control={control}
          name="bio"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("pastors.form.biography")}
              </FieldLabel>
              <RichTextEditor
                className="border rounded-md"
                onReady={(methods) => {
                  if (field.value) methods.injectHTML(field.value);
                }}
                onChange={(_markdown, html) => field.onChange(html)}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("pastors.form.notes")}
              </FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
                rows={2}
                placeholder={t("pastors.form.notes_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}

