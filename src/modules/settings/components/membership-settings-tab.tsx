"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Users } from "lucide-react"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { MembershipFormData } from "../validations"
import { useTranslation } from "@/context/i18n-context"

interface MembershipSettingsTabProps {
  form: UseFormReturn<MembershipFormData>
  onSubmit: (data: MembershipFormData) => Promise<void>
}

export function MembershipSettingsTab({ form, onSubmit }: MembershipSettingsTabProps) {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5" />
          <span>{t("settings.membership.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.membership.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="membership_auto_approve"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel>{t("settings.membership.auto_approve_label")}</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.membership.auto_approve_description")}
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Separator />

              <FormField
                control={form.control}
                name="membership_require_baptism"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <FormLabel>{t("settings.membership.require_baptism_label")}</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        {t("settings.membership.require_baptism_description")}
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Separator />

              <FormField
                control={form.control}
                name="membership_min_age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("settings.membership.min_age_label")}</FormLabel>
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

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
