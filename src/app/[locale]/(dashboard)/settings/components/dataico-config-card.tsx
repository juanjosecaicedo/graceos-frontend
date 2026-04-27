"use client"

import { UseFormReturn } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FinanceFormData } from "../schemas"

import { useTranslation } from "@/context/i18n-context"

interface DataicoConfigCardProps {
  form: UseFormReturn<FinanceFormData>
}

export function DataicoConfigCard({ form }: DataicoConfigCardProps) {
  const { t } = useTranslation()

  return (
    <Card className="border-green-200 bg-green-50/50">
      <CardHeader>
        <CardTitle className="text-base">{t("settings.finance.dataico_title")}</CardTitle>
        <CardDescription>{t("settings.finance.dataico_description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="finance_dataico_config.account_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("settings.finance.dataico_account_id_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("settings.finance.dataico_account_id_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="finance_dataico_config.auth_token"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("settings.finance.dataico_auth_token_label")}</FormLabel>
                <FormControl>
                  <Input type="password" placeholder={t("settings.finance.dataico_auth_token_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="finance_dataico_config.user_email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("settings.finance.dataico_user_email_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("settings.finance.dataico_user_email_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
