"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useBibleBooks } from "@/modules/daily-verses/hooks/useBibleBooks";
import { DailyChallengeFormValues } from "../../validations";

const NO_BOOK = "__none__";

/** Question, explanation shown after answering, and the Bible reference. */
export function ChallengeContentFields({ form }: { form: UseFormReturn<DailyChallengeFormValues> }) {
  const { t } = useTranslation();
  const isPassage = useWatch({ control: form.control, name: "type" }) === "passage";
  const { data: booksData } = useBibleBooks();
  const books = booksData?.data ?? [];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      <Controller control={form.control} name="question" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="md:col-span-4">
          <FieldLabel htmlFor="question">
            {isPassage ? t("daily_challenges.form.instruction_label") : `${t("daily_challenges.form.question_label")} *`}
          </FieldLabel>
          <Textarea
            id="question" rows={2} {...field} aria-invalid={fieldState.invalid}
            placeholder={isPassage ? t("daily_challenges.form.instruction_placeholder") : undefined}
          />
          <FieldDescription>{t(isPassage ? "daily_challenges.form.instruction_hint" : "daily_challenges.form.question_hint")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller control={form.control} name="explanation" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="md:col-span-4">
          <FieldLabel htmlFor="explanation">{t("daily_challenges.form.explanation_label")}</FieldLabel>
          <Textarea id="explanation" rows={3} {...field} />
          <FieldDescription>{t("daily_challenges.form.explanation_hint")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller control={form.control} name="reference_book" render={({ field }) => (
        <Field className="md:col-span-2">
          <FieldLabel>{t("daily_challenges.form.book_label")}</FieldLabel>
          <Select value={field.value ?? NO_BOOK} onValueChange={(v) => field.onChange(v === NO_BOOK ? null : v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_BOOK}>{t("daily_challenges.form.no_book")}</SelectItem>
              {books.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      )} />

      <Controller control={form.control} name="reference_chapter" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="reference_chapter">{t("daily_challenges.form.chapter_label")}</FieldLabel>
          <Input
            id="reference_chapter" type="number" min={1} value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value === "" ? null : Number(e.target.value))}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller control={form.control} name="reference_verses" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="reference_verses">{t("daily_challenges.form.verses_label")}</FieldLabel>
          <Input id="reference_verses" placeholder="9-10" {...field} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
    </div>
  );
}
