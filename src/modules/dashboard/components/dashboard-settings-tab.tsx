"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { LayoutDashboard } from "lucide-react"
import { Form, FormField } from "@/components/ui/form"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldTitle,
} from "@/components/ui/field"
import { DashboardSettingsFormData } from "../types"
import { useTranslation } from "@/context/i18n-context"

interface DashboardSettingsTabProps {
  form: UseFormReturn<DashboardSettingsFormData>
  onSubmit: (data: DashboardSettingsFormData) => Promise<void>
}

export default function DashboardSettingsTab({ form, onSubmit }: DashboardSettingsTabProps) {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <LayoutDashboard className="h-5 w-5" />
          <span>{t("settings.dashboard.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.dashboard.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FieldGroup>
              <FormField
                control={form.control}
                name="enable_income_widget"
                render={({ field }) => (
                  <FieldLabel htmlFor="enable_income_widget">
                    <Field orientation="horizontal">
                      <Checkbox
                        id="enable_income_widget"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <FieldContent>
                        <FieldTitle>{t("settings.dashboard.enable_income_widget_label")}</FieldTitle>
                        <FieldDescription>
                          {t("settings.dashboard.enable_income_widget_description")}
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  </FieldLabel>
                )}
              />

              <FieldSeparator />

              <FormField
                control={form.control}
                name="enable_expense_widget"
                render={({ field }) => (
                  <FieldLabel htmlFor="enable_expense_widget">
                    <Field orientation="horizontal">
                      <Checkbox
                        id="enable_expense_widget"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <FieldContent>
                        <FieldTitle>{t("settings.dashboard.enable_expense_widget_label")}</FieldTitle>
                        <FieldDescription>
                          {t("settings.dashboard.enable_expense_widget_description")}
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  </FieldLabel>
                )}
              />

              <FieldSeparator />

              <FormField
                control={form.control}
                name="enable_donation_widget"
                render={({ field }) => (
                  <FieldLabel htmlFor="enable_donation_widget">
                    <Field orientation="horizontal">
                      <Checkbox
                        id="enable_donation_widget"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <FieldContent>
                        <FieldTitle>{t("settings.dashboard.enable_donation_widget_label")}</FieldTitle>
                        <FieldDescription>
                          {t("settings.dashboard.enable_donation_widget_description")}
                        </FieldDescription>
                      </FieldContent>
                    </Field>
                  </FieldLabel>
                )}
              />
            </FieldGroup>

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
