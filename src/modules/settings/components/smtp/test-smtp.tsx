"use client";

import { Controller } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTestSmtp } from "./useTestSmtp";

export default function TestSmtp() {
  const { form, onSubmit, sending, response, t } = useTestSmtp();

  return (
    <Card className="max-w-xl mt-9">
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="to"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("settings.smtp.test_destination_label")}</FieldLabel>
                  <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.test_destination_placeholder")} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="subject"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("settings.smtp.test_subject_label")}</FieldLabel>
                  <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.test_subject_placeholder")} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="message"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("settings.smtp.test_message_label")}</FieldLabel>
                  <Textarea id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.test_message_placeholder")} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <Button type="submit" className="w-full" disabled={sending}>
            {sending ? t("settings.smtp.test_sending") : t("settings.smtp.test_send_button")}
          </Button>
          {response && <p className="text-sm text-center mt-2">{response}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
