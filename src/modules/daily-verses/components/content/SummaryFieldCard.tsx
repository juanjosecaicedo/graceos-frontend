"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError } from "@/components/ui/field";
import { RichTextEditor } from "@/components/rich-editor/rich-text-editor";
import { useTranslation } from "@/context/i18n-context";
import { htmlTextLength } from "../../validations/engagement";

interface Props {
  value: string | null | undefined;
  maxLength: number;
  error?: string;
  onChange: (html: string | null) => void;
}

/** Optional HTML summary shown in the app as a third story. */
export function SummaryFieldCard({ value, maxLength, error, onChange }: Props) {
  const { t } = useTranslation();
  const length = htmlTextLength(value);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_verse.content.summary_section")}</CardTitle>
        <CardDescription>{t("daily_verse.content.summary_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Field data-invalid={Boolean(error)}>
          <RichTextEditor
            className="rounded-md border"
            onReady={(methods) => {
              if (value) methods.injectHTML(value);
            }}
            onChange={(_markdown, html) => onChange(htmlTextLength(html) > 0 ? html : null)}
          />
          <FieldDescription className="flex justify-between gap-2">
            <span>{t("daily_verse.content.summary_hint")}</span>
            <span className={length > maxLength ? "text-destructive tabular-nums" : "tabular-nums"}>
              {length}/{maxLength}
            </span>
          </FieldDescription>
          {error && <FieldError errors={[{ message: error }]} />}
        </Field>
      </CardContent>
    </Card>
  );
}
