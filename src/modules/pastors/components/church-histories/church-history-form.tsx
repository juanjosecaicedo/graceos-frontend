"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { useChurchHistoriesMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import {
  ChurchHistoryResource,
  ChurchHistoryCreateData,
  ChurchHistoryUpdateData,
} from "@/modules/pastors/types"
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  pastorId: string | number
  history?: ChurchHistoryResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

export function ChurchHistoryForm({ pastorId, history, mode, onSuccess, onCancel }: Props) {
  const { t } = useTranslation()
  const { create, update } = useChurchHistoriesMutations(pastorId)
  const { data: churchesData } = useChurches({ page: 1, perPage: 100 })
  const churches = churchesData?.data ?? []
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState<Omit<ChurchHistoryCreateData, "pastor_id">>(() => {
    if (mode === "edit" && history) {
      const a = history.attributes
      return {
        church_id: a.church_id ?? null,
        church_name: a.church_name,
        church_location: a.church_location ?? "",
        role: a.role,
        start_date: a.start_date,
        end_date: a.end_date ?? "",
        is_current: a.is_current,
        reason_for_leaving: a.reason_for_leaving ?? "",
        notes: a.notes ?? "",
      }
    }
    return {
      church_id: null,
      church_name: "",
      church_location: "",
      role: "",
      start_date: "",
      end_date: null,
      is_current: false,
      reason_for_leaving: null,
      notes: null,
    }
  })

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    try {
      if (mode === "create") {
        await create.mutateAsync(form)
      } else if (history) {
        await update.mutateAsync({ id: history.id, ...form } as ChurchHistoryUpdateData)
      }
      onSuccess?.()
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, unknown> } })?.details?.errors ?? {}
      if (Object.keys(details).length > 0) {
        const flat: Record<string, string> = {}
        for (const [key, msgs] of Object.entries(details)) {
          flat[key] = Array.isArray(msgs) ? (msgs as string[])[0] : String(msgs)
        }
        setErrors(flat)
      }
    }
  }

  const isSubmitting = create.isPending || update.isPending

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="h_church_name">
            {t("pastors.church_history.form.church_name")} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="h_church_name"
            value={form.church_name}
            onChange={(e) => set("church_name", e.target.value)}
            placeholder={t("pastors.church_history.form.church_name_placeholder")}
          />
          {errors.church_name && <p className="text-xs text-destructive">{errors.church_name}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="h_church_id">{t("pastors.church_history.form.system_church")}</Label>
          <Select
            value={form.church_id ? String(form.church_id) : "none"}
            onValueChange={(v) => set("church_id", v === "none" ? null : Number(v))}
          >
            <SelectTrigger id="h_church_id">
              <SelectValue placeholder={t("pastors.church_history.form.select_system_church")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t("pastors.church_history.form.external_church")}</SelectItem>
              {churches.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.attributes.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="h_role">
            {t("pastors.church_history.form.role")} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="h_role"
            value={form.role}
            onChange={(e) => set("role", e.target.value)}
            placeholder={t("pastors.church_history.form.role_placeholder")}
          />
          {errors.role && <p className="text-xs text-destructive">{errors.role}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="h_location">{t("pastors.church_history.form.location")}</Label>
          <Input
            id="h_location"
            value={form.church_location ?? ""}
            onChange={(e) => set("church_location", e.target.value)}
            placeholder={t("pastors.church_history.form.location_placeholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="h_start_date">
            {t("pastors.church_history.form.start_date")} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="h_start_date"
            type="date"
            value={form.start_date}
            onChange={(e) => set("start_date", e.target.value)}
          />
          {errors.start_date && <p className="text-xs text-destructive">{errors.start_date}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="h_end_date">
            {t("pastors.church_history.form.end_date")}{" "}
            <span className="text-xs text-muted-foreground">{t("pastors.church_history.form.end_date_hint")}</span>
          </Label>
          <Input
            id="h_end_date"
            type="date"
            value={form.end_date ?? ""}
            onChange={(e) => set("end_date", e.target.value || null)}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 py-1">
        <Switch
          id="h_is_current"
          checked={form.is_current ?? false}
          onCheckedChange={(v) => set("is_current", v)}
        />
        <div>
          <Label htmlFor="h_is_current" className="cursor-pointer">
            {t("pastors.church_history.form.is_current")}
          </Label>
          {form.is_current && (
            <p className="text-xs text-orange-600">{t("pastors.church_history.form.is_current_warning")}</p>
          )}
        </div>
      </div>

      {!form.is_current && (
        <div className="space-y-1.5">
          <Label htmlFor="h_reason">{t("pastors.church_history.form.reason_for_leaving")}</Label>
          <Input
            id="h_reason"
            value={form.reason_for_leaving ?? ""}
            onChange={(e) => set("reason_for_leaving", e.target.value)}
            placeholder={t("pastors.church_history.form.reason_placeholder")}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="h_notes">{t("pastors.church_history.form.notes")}</Label>
        <Textarea
          id="h_notes"
          value={form.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
        />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t("pastors.church_history.form.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("pastors.church_history.form.add") : t("pastors.church_history.form.save")}
        </Button>
      </div>
    </form>
  )
}
