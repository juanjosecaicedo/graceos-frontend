"use client"

import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Heart, Loader2, Palmtree, Save, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { useTranslation } from "@/context/i18n-context"
import { useAbsenceWorkflowMutations } from "@/modules/absences/hooks/useAbsenceWorkflowMutations"
import { useAbsenceSettings } from "@/modules/absences/hooks/useAbsencesQueries"
import { AbsenceSettingsFormValues, getAbsenceSettingsSchema } from "@/modules/absences/validations"
import { AbsenceSettingNumberField as NumberField } from "./absences/absence-setting-number-field"

const DEFAULTS: AbsenceSettingsFormValues = {
  vacation_days_per_year: 15,
  require_admin_approval: true,
  min_advance_days_notice: 15,
  bereavement_days: 5,
  paternity_days: 14,
  maternity_days: 126,
  max_unpaid_days: 30,
}

export function AbsencesSettingsTab() {
  const { t } = useTranslation()
  const { data, isLoading } = useAbsenceSettings()
  const { updateSettings } = useAbsenceWorkflowMutations()
  const form = useForm<AbsenceSettingsFormValues>({ resolver: zodResolver(getAbsenceSettingsSchema(t)), defaultValues: DEFAULTS })

  useEffect(() => {
    if (data) form.reset({ ...DEFAULTS, ...data })
  }, [data, form])

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
  }

  return (
    <form onSubmit={form.handleSubmit((v) => updateSettings.mutate(v))} className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2"><Palmtree className="h-5 w-5 text-amber-500" /><CardTitle className="text-base font-semibold">{t("absences.settings.vacation_policy_title")}</CardTitle></div>
          <CardDescription className="text-xs">{t("absences.settings.vacation_policy_description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField form={form} name="vacation_days_per_year" min={1} max={90} hintKey="absences.settings.vacation_days_hint" />
            <NumberField form={form} name="min_advance_days_notice" min={0} max={180} hintKey="absences.settings.min_advance_days_hint" />
          </div>
          <Controller
            name="require_admin_approval"
            control={form.control}
            render={({ field }) => (
              <Field orientation="horizontal" className="justify-between items-center p-3 border rounded-lg bg-muted/20">
                <FieldContent>
                  <FieldLabel htmlFor="require_admin_approval" className="text-xs font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />{t("absences.settings.require_admin_approval")}</FieldLabel>
                  <FieldDescription className="text-xs">{t("absences.settings.require_admin_approval_hint")}</FieldDescription>
                </FieldContent>
                <Switch id="require_admin_approval" checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2"><Heart className="h-5 w-5 text-rose-500" /><CardTitle className="text-base font-semibold">{t("absences.settings.other_leaves_title")}</CardTitle></div>
          <CardDescription className="text-xs">{t("absences.settings.other_leaves_description")}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField form={form} name="bereavement_days" min={1} max={60} hintKey="absences.settings.bereavement_days_hint" />
          <NumberField form={form} name="paternity_days" min={1} max={180} hintKey="absences.settings.paternity_days_hint" />
          <NumberField form={form} name="maternity_days" min={1} max={365} hintKey="absences.settings.maternity_days_hint" />
          <NumberField form={form} name="max_unpaid_days" min={1} max={365} hintKey="absences.settings.max_unpaid_days_hint" />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={updateSettings.isPending} className="gap-2">
          {updateSettings.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {t("common.save_changes")}
        </Button>
      </div>
    </form>
  )
}
