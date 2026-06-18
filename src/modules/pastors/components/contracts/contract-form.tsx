"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { useContractsMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import {
  ContractResource,
  ContractCreateData,
  ContractUpdateData,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  SALARY_TYPE_LABELS,
  ContractType,
  ContractStatus,
  SalaryType,
} from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"
import ChurchComboboxField from "@/components/Church"

interface Props {
  pastorId: string | number
  contract?: ContractResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

export function ContractForm({ pastorId, contract, mode, onSuccess, onCancel }: Props) {
  const { t } = useTranslation()
  const { create, update } = useContractsMutations(pastorId)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState<Omit<ContractCreateData, "pastor_id">>(() => {
    if (mode === "edit" && contract) {
      const a = contract.attributes
      return {
        church_id: a.church_id ?? 0,
        contract_type: a.contract_type,
        status: a.status,
        start_date: a.start_date,
        end_date: a.end_date ?? "",
        salary: a.salary ?? "",
        salary_currency: a.salary_currency ?? "COP",
        salary_type: a.salary_type ?? "monthly",
        benefits: a.benefits ?? [],
        notes: a.notes ?? "",
      }
    }
    return {
      church_id: 0,
      contract_type: "permanent",
      status: "active",
      start_date: "",
      end_date: null,
      salary: "",
      salary_currency: "COP",
      salary_type: "monthly",
      benefits: [],
      notes: "",
    }
  })

  const set = (key: keyof typeof form, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    try {
      if (mode === "create") {
        await create.mutateAsync(form)
      } else if (contract) {
        await update.mutateAsync({ id: contract.id, ...form } as ContractUpdateData)
      }
      onSuccess?.()
    } catch (err: any) {
      const details = err?.details?.errors ?? {}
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
          <Label htmlFor="c_church_id">
            {t("pastors.contracts.form.church")} <span className="text-destructive">*</span>
          </Label>
          <ChurchComboboxField
            type="openField"
            name="c_church_id"
            value={form.church_id || null}
            placeholder={t("pastors.contracts.form.select_church")}
            emptyMessage={t("pastors.columns.church")}
            className="w-full"
            onChange={(v) => set("church_id", v ?? 0)}
          />
          {errors.church_id && <p className="text-xs text-destructive">{errors.church_id}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contract_type">
            {t("pastors.contracts.form.contract_type")} <span className="text-destructive">*</span>
          </Label>
          <Select value={form.contract_type} onValueChange={(v) => set("contract_type", v as ContractType)}>
            <SelectTrigger id="contract_type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CONTRACT_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.contract_type && <p className="text-xs text-destructive">{errors.contract_type}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="c_status">{t("pastors.contracts.form.status")}</Label>
          <Select value={form.status ?? "active"} onValueChange={(v) => set("status", v as ContractStatus)}>
            <SelectTrigger id="c_status"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CONTRACT_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="start_date">
            {t("pastors.contracts.form.start_date")} <span className="text-destructive">*</span>
          </Label>
          <Input id="start_date" type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} />
          {errors.start_date && <p className="text-xs text-destructive">{errors.start_date}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="end_date">
            {t("pastors.contracts.form.end_date")}{" "}
            <span className="text-xs text-muted-foreground">{t("pastors.contracts.form.end_date_hint")}</span>
          </Label>
          <Input id="end_date" type="date" value={form.end_date ?? ""} onChange={(e) => set("end_date", e.target.value || null)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="salary">{t("pastors.contracts.form.salary")}</Label>
          <Input id="salary" type="number" value={form.salary as string} onChange={(e) => set("salary", e.target.value)} placeholder="3000000" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="salary_currency">{t("pastors.contracts.form.currency")}</Label>
          <Input id="salary_currency" value={form.salary_currency ?? "COP"} onChange={(e) => set("salary_currency", e.target.value)} placeholder="COP" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="salary_type">{t("pastors.contracts.form.frequency")}</Label>
          <Select value={form.salary_type ?? "monthly"} onValueChange={(v) => set("salary_type", v as SalaryType)}>
            <SelectTrigger id="salary_type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(SALARY_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="c_notes">{t("pastors.contracts.form.notes")}</Label>
        <Textarea
          id="c_notes"
          value={form.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          placeholder={t("pastors.contracts.form.notes_placeholder")}
        />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t("pastors.contracts.form.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("pastors.contracts.form.create") : t("pastors.contracts.form.save")}
        </Button>
      </div>
    </form>
  )
}
