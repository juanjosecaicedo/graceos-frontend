"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MailsIcon } from "lucide-react"
import SmtpForm from "@/app/[locale]/(dashboard)/settings/smtp-form"
import TestSmtp from "@/app/[locale]/(dashboard)/settings/test-smtp"

export function SmtpSettingsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MailsIcon className="h-5 w-5" />
          <span>Configuración SMTP</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-10">
          <SmtpForm />
          <TestSmtp />
        </div>
      </CardContent>
    </Card>
  )
}
