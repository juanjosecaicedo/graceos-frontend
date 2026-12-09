"use client";

import { Check } from "lucide-react";
import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { useChurches } from "@/modules/churches/hooks/queries/useChurchBaseQueries";
import { CompetitionFormValues } from "../../validations/competition";

/** Churches of the network that compete, picked as chips. */
export function CompetitionChurchesField({ form, disabled }: { form: UseFormReturn<CompetitionFormValues>; disabled: boolean }) {
  const { t } = useTranslation();
  const { data, isLoading } = useChurches({ per_page: 200 });
  const churches = data?.data ?? [];

  return (
    <Controller control={form.control} name="church_ids" render={({ field, fieldState }) => (
      <Field data-invalid={fieldState.invalid}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <FieldLabel>{`${t("daily_challenges.competitions.form.churches")} *`}</FieldLabel>
          <FieldDescription>
            {t("daily_challenges.competitions.form.churches_count", { count: field.value.length, total: churches.length })}
          </FieldDescription>
        </div>
        {isLoading && <Skeleton className="h-16 w-full" />}
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("daily_challenges.competitions.form.churches")}>
          {churches.map((church) => {
            const id = Number(church.id);
            const on = field.value.includes(id);
            return (
              <button
                key={church.id} type="button" disabled={disabled} aria-pressed={on}
                onClick={() => field.onChange(on ? field.value.filter((v) => v !== id) : [...field.value, id])}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors disabled:opacity-60",
                  on ? "border-primary bg-primary/5 font-medium" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {on && <Check className="size-3.5" />}
                {church.attributes.name}
              </button>
            );
          })}
        </div>
        <FieldError errors={[fieldState.error]} />
      </Field>
    )} />
  );
}
