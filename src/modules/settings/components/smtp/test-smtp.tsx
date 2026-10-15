"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { smtpTestSchema, SmtpTestFormData } from "../../validations";

export default function TestSmtp() {
  const { t } = useTranslation();
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const form = useForm<SmtpTestFormData>({
    resolver: zodResolver(smtpTestSchema(t)),
    defaultValues: {
      to: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (data: SmtpTestFormData) => {
    setSending(true);
    setResponse(null);

    try {
      const res = await fetch("/api/test-smtp", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await res.json();
      setResponse(result.message || t("settings.smtp.test_success"));
    } catch {
      setResponse(t("settings.smtp.test_error"));
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="max-w-xl mt-9">
      <CardContent className="p-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="to"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("settings.smtp.test_destination_label")}</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("settings.smtp.test_destination_placeholder")}
                    {...field}
                  />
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
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("settings.smtp.test_subject_placeholder")}
                    {...field}
                  />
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
                  <Textarea
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("settings.smtp.test_message_placeholder")}
                    {...field}
                  />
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
