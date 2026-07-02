"use client";

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { z } from "zod";
import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";

export const smtpTestSchema = (t: (key: string) => string) => z.object({
  to: z.string().email(t("settings.validation.invalid_email")),
  subject: z.string().min(1, t("settings.validation.subject_required")),
  message: z.string().min(1, t("settings.validation.message_required")),
})

export type SmtpTestFormData = z.infer<ReturnType<typeof smtpTestSchema>>

export default function TestSmtp() {
  const { t } = useTranslation()
  const [sending, setSending] = useState(false)
  const [response, setResponse] = useState<string | null>(null)

  const form = useForm<SmtpTestFormData>({
    resolver: zodResolver(smtpTestSchema(t)),
    defaultValues: {
      to: "",
      subject: "",
      message: "",
    },
  })

  const onSubmit = async (data: SmtpTestFormData) => {
    setSending(true)
    setResponse(null)

    try {
      const res = await fetch("/api/test-smtp", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await res.json()
      setResponse(result.message || t("settings.smtp.test_success"))
    } catch {
      setResponse(t("settings.smtp.test_error"))
    } finally {
      setSending(false)
    }
  }


  return (
    <Card className="max-w-xl mt-9">
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="to"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("settings.smtp.test_destination_label")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("settings.smtp.test_destination_placeholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("settings.smtp.test_subject_label")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("settings.smtp.test_subject_placeholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("settings.smtp.test_message_label")}</FormLabel>
                  <FormControl>
                    <Textarea placeholder={t("settings.smtp.test_message_placeholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={sending}>
              {sending ? t("settings.smtp.test_sending") : t("settings.smtp.test_send_button")}
            </Button>

            {response && <p className="text-sm text-center mt-2">{response}</p>}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}