"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail } from "lucide-react"
import SMTPForm from "@/app/[locale]/(dashboard)/settings/smtp-form"
import TestSmtp from "@/app/[locale]/(dashboard)/settings/test-smtp"

import { useTranslation } from "@/context/i18n-context"

export function SmtpSettingsTab() {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            {t("settings.smtp.title")}
          </CardTitle>
          <CardDescription>
            {t("settings.smtp.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <SMTPForm />
            <TestSmtp />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
