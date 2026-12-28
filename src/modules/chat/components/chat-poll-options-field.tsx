"use client";

import { Controller, type UseFieldArrayReturn, type UseFormReturn } from "react-hook-form";
import { PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { POLL_MAX_OPTIONS, type PollFormValues } from "../validations/poll";

interface Props {
  form: UseFormReturn<PollFormValues>;
  options: UseFieldArrayReturn<PollFormValues, "options">;
}

/** Las opciones de la encuesta: se agregan hasta 12 y se quitan mientras queden 2. */
export function ChatPollOptionsField({ form, options }: Props) {
  const { t } = useTranslation();
  const listError = form.formState.errors.options;

  return (
    <Field data-invalid={!!listError?.root || !!listError?.message}>
      <FieldLabel className="flex justify-between">
        <span>{t("chat.poll.options")}</span>
        <span className="font-normal text-muted-foreground">{t("chat.poll.options_count", { count: options.fields.length, max: POLL_MAX_OPTIONS })}</span>
      </FieldLabel>
      <div className="flex flex-col gap-2">
        {options.fields.map((item, index) => (
          <Controller key={item.id} control={form.control} name={`options.${index}.text`} render={({ field, fieldState }) => (
            <div>
              <div className="flex items-center gap-1.5">
                <Input {...field} aria-label={t("chat.poll.option_n", { n: index + 1 })} placeholder={t("chat.poll.option_n", { n: index + 1 })} />
                {options.fields.length > 2 ? (
                  <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" onClick={() => options.remove(index)}
                    aria-label={t("chat.poll.remove_option", { n: index + 1 })}>
                    <XIcon className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </div>
          )} />
        ))}
      </div>
      {options.fields.length < POLL_MAX_OPTIONS ? (
        <Button type="button" variant="ghost" className="justify-start" onClick={() => options.append({ text: "" })}>
          <PlusIcon aria-hidden="true" /> {t("chat.poll.add_option")}
        </Button>
      ) : null}
      {listError?.root || listError?.message ? <FieldError errors={[listError.root ?? listError]} /> : null}
    </Field>
  );
}
