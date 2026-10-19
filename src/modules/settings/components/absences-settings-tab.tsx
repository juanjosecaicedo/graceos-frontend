"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2, Save, Palmtree, ShieldCheck, Clock, Heart } from "lucide-react"
import { AbsenceSettings } from "@/modules/absences/types"
import { useAbsenceSettings } from "@/modules/absences/hooks/useAbsencesQueries"
import { useAbsencesMutations } from "@/modules/absences/hooks/useAbsencesMutations"
import { useTranslation } from "@/context/i18n-context"

const DEFAULT_SETTINGS: AbsenceSettings = {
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
  const { updateSettings } = useAbsencesMutations()
  const [settings, setSettings] = useState<AbsenceSettings>(DEFAULT_SETTINGS)

  const [prevData, setPrevData] = useState(data)
  if (data && data !== prevData) {
    setPrevData(data)
    setSettings(data)
  }

  const set = <K extends keyof AbsenceSettings>(key: K, value: AbsenceSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }))

  const handleSave = () => {
    updateSettings.mutate(settings)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Vacations Policy Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Palmtree className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-base font-semibold">
              {t("absences.settings.vacation_policy_title")}
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            {t("absences.settings.vacation_policy_description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vacation_days_per_year" className="text-xs font-semibold">
                {t("absences.settings.vacation_days_per_year")}
              </Label>
              <Input
                id="vacation_days_per_year"
                type="number"
                min="1"
                max="90"
                value={settings.vacation_days_per_year}
                onChange={(e) => set("vacation_days_per_year", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.vacation_days_hint")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="min_advance_days_notice" className="text-xs font-semibold">
                {t("absences.settings.min_advance_days_notice")}
              </Label>
              <Input
                id="min_advance_days_notice"
                type="number"
                min="0"
                max="180"
                value={settings.min_advance_days_notice}
                onChange={(e) => set("min_advance_days_notice", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.min_advance_days_hint")}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <Label className="text-xs font-semibold">
                  {t("absences.settings.require_admin_approval")}
                </Label>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("absences.settings.require_admin_approval_hint")}
              </p>
            </div>
            <Switch
              checked={settings.require_admin_approval}
              onCheckedChange={(val) => set("require_admin_approval", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Other Leaves Policy Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-500" />
            <CardTitle className="text-base font-semibold">
              {t("absences.settings.other_leaves_title")}
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            {t("absences.settings.other_leaves_description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bereavement_days" className="text-xs font-semibold">
                {t("absences.settings.bereavement_days")}
              </Label>
              <Input
                id="bereavement_days"
                type="number"
                min="1"
                max="60"
                value={settings.bereavement_days}
                onChange={(e) => set("bereavement_days", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.bereavement_days_hint")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paternity_days" className="text-xs font-semibold">
                {t("absences.settings.paternity_days")}
              </Label>
              <Input
                id="paternity_days"
                type="number"
                min="1"
                max="180"
                value={settings.paternity_days}
                onChange={(e) => set("paternity_days", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.paternity_days_hint")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maternity_days" className="text-xs font-semibold">
                {t("absences.settings.maternity_days")}
              </Label>
              <Input
                id="maternity_days"
                type="number"
                min="1"
                max="365"
                value={settings.maternity_days}
                onChange={(e) => set("maternity_days", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.maternity_days_hint")}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_unpaid_days" className="text-xs font-semibold">
                {t("absences.settings.max_unpaid_days")}
              </Label>
              <Input
                id="max_unpaid_days"
                type="number"
                min="1"
                max="365"
                value={settings.max_unpaid_days}
                onChange={(e) => set("max_unpaid_days", Number(e.target.value))}
              />
              <p className="text-[11px] text-muted-foreground">
                {t("absences.settings.max_unpaid_days_hint")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="gap-2"
        >
          {updateSettings.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {t("common.save_changes")}
        </Button>
      </div>
    </div>
  )
}
