"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { DollarSign } from "lucide-react"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FinanceFormData, SiigoMetadata } from "../schemas"
import { DataicoConfigCard } from "./dataico-config-card"
import { SiigoConfigCard } from "./siigo-config-card"

import { useTranslation } from "@/context/i18n-context"

// Hoisted to module level — rendering-hoist-jsx
const FINANCE_SOFTWARE_OPTIONS = [
  { label: 'Dataico', value: 'dataico', imageUrl: "https://app.dataico.com/svg/dataico-logo.svg" },
  { label: 'Siigo', value: 'siigo', imageUrl: "https://www.siigo.com/_next/static/media/logo-slogan.0859d43c.webp" },
]

interface FinanceSettingsTabProps {
  form: UseFormReturn<FinanceFormData>
  onSubmit: (data: FinanceFormData) => Promise<void>
  siigoMetadata: SiigoMetadata
  loadingSiigoMetadata: boolean
  onLoadSiigoMetadata: () => void
  onLoadSiigoPaymentTypes: (documentId: number) => Promise<void>
}

export function FinanceSettingsTab({
  form,
  onSubmit,
  siigoMetadata,
  loadingSiigoMetadata,
  onLoadSiigoMetadata,
  onLoadSiigoPaymentTypes,
}: FinanceSettingsTabProps) {
  const { t } = useTranslation()
  const billingSoftware = form.watch('finance_billing_software')

  const CURRENCY_OPTIONS = [
    { value: 'COP', label: t('settings.finance.currency_placeholder') + ' (COP)' },
    { value: 'USD', label: t('settings.finance.currency_placeholder') + ' (USD)' },
    { value: 'MXN', label: t('settings.finance.currency_placeholder') + ' (MXN)' },
    { value: 'EUR', label: t('settings.finance.currency_placeholder') + ' (EUR)' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <DollarSign className="h-5 w-5" />
          <span>{t("settings.finance.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.finance.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="finance_currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.finance.currency_label")}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t("settings.finance.currency_placeholder")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CURRENCY_OPTIONS.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="finance_tithe_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.finance.tithe_label")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="finance_enable_online_donations"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <FormLabel>{t("settings.finance.online_donations_label")}</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.finance.online_donations_description")}
                    </p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <Separator />
            <h2 className="text-sm font-semibold">{t("settings.finance.billing_config_title")}</h2>

            <FormField
              control={form.control}
              name="finance_billing_software"
              render={({ field }) => (
                <FormItem>
                  <div className="space-y-0.5">
                    <FormLabel>{t("settings.finance.software_label")}</FormLabel>
                  </div>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("settings.finance.billing_software_placeholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {FINANCE_SOFTWARE_OPTIONS.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          <img width={25} src={option.imageUrl} alt={option.label} className="h-4 w-4" />{' '}
                          <span>{option.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  <FormDescription>
                    {t("settings.finance.billing_software_description")}
                  </FormDescription>
                </FormItem>
              )}
            />

            {billingSoftware === 'dataico' && <DataicoConfigCard form={form} />}

            {billingSoftware === 'siigo' && (
              <SiigoConfigCard
                form={form}
                metadata={siigoMetadata}
                loadingMetadata={loadingSiigoMetadata}
                onLoadMetadata={onLoadSiigoMetadata}
                onLoadPaymentTypes={onLoadSiigoPaymentTypes}
              />
            )}

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
