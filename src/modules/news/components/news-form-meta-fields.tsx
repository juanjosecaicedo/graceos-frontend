"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { NewsFormData } from "../validations";

interface NewsFormMetaFieldsProps {
  form: UseFormReturn<NewsFormData>;
}

export function NewsFormMetaFields({ form }: NewsFormMetaFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="category"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("news.form.category_label")}
              </FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("news.form.category_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">{t("news.categories.announcement")}</SelectItem>
                  <SelectItem value="event">{t("news.categories.event")}</SelectItem>
                  <SelectItem value="internal">{t("news.categories.internal")}</SelectItem>
                  <SelectItem value="campaign">{t("news.categories.campaign")}</SelectItem>
                  <SelectItem value="testimony">{t("news.categories.testimony")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("news.form.status_label")}
              </FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("news.form.status_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">{t("news.status.draft")}</SelectItem>
                  <SelectItem value="published">{t("news.status.published")}</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={form.control}
        name="published_at"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("news.form.published_at_label")}
            </FieldLabel>
            <Input
              id={field.name}
              type="datetime-local"
              aria-invalid={fieldState.invalid}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value || null)}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

