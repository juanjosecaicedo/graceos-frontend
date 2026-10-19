"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Loader2, User, Briefcase, Calendar, Sparkles } from "lucide-react"
import { useEmployeesMutations } from "@/modules/employees/hooks/useEmployeesMutations"
import {
  EmployeeResource,
  EmployeeCreateData,
  EmployeeUpdateData,
  EMPLOYEE_STATUS_LABELS,
  EmployeeStatus,
} from "@/modules/employees/types"
import { useTranslation } from "@/context/i18n-context"
import MemberComboboxField from "@/components/member-field"
import ChurchComboboxField from "@/components/church-field"

interface Props {
  employee?: EmployeeResource
  mode: "create" | "edit"
}

const EMPTY_FORM: EmployeeCreateData = {
  member_id: 0,
  church_id: 0,
  employee_code: "",
  position: "",
  department: "",
  status: "active",
  hire_date: "",
  work_schedule: "",
  notes: "",
}

export function EmployeeForm({ employee, mode }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update } = useEmployeesMutations()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState<EmployeeCreateData>(() => {
    if (mode === "edit" && employee) {
      const a = employee.attributes
      return {
        member_id: a.member_id,
        church_id: a.church_id,
        employee_code: a.employee_code ?? "",
        position: a.position ?? "",
        department: a.department ?? "",
        status: a.status ?? "active",
        hire_date: a.hire_date ?? "",
        work_schedule: a.work_schedule ?? "",
        notes: a.notes ?? "",
      }
    }
    return EMPTY_FORM
  })

  const handleGenerateEmployeeCode = useCallback(() => {
    const random = Math.random().toString(36).substring(2, 7).toUpperCase()
    setForm((prev) => ({ ...prev, employee_code: `EMP-${random}` }))
  }, [])

  const set = <K extends keyof EmployeeCreateData>(
    key: K,
    value: EmployeeCreateData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    try {
      if (mode === "create") {
        await create.mutateAsync(form)
        router.push("/employees")
      } else if (employee) {
        const payload: EmployeeUpdateData = { id: employee.id, ...form }
        await update.mutateAsync(payload)
        router.push(`/employees/${employee.id}`)
      }
    } catch (err) {
      const details =
        (err as { details?: { errors?: Record<string, unknown> } })?.details
          ?.errors ?? {}
      if (Object.keys(details).length > 0) {
        const flat: Record<string, string> = {}
        for (const [key, msgs] of Object.entries(details)) {
          flat[key] = Array.isArray(msgs)
            ? (msgs as string[])[0]
            : String(msgs)
        }
        setErrors(flat)
      }
    }
  }

  const isSubmitting = create.isPending || update.isPending

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Sección 1: Miembro y Sede */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            {t("employees.form.member_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="member_id">
              {t("employees.form.member")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <MemberComboboxField
              type="openField"
              value={form.member_id || null}
              placeholder={t("employees.form.select_member")}
              disabled={mode === "edit"}
              onChange={(v) => set("member_id", v ?? 0)}
            />
            {errors.member_id && (
              <p className="text-xs text-destructive">{errors.member_id}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="church_id">
              {t("employees.form.church")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <ChurchComboboxField
              type="openField"
              value={form.church_id || null}
              placeholder={t("employees.form.select_church")}
              emptyMessage={t("employees.columns.church")}
              className="w-full"
              onChange={(v) => set("church_id", v ?? 0)}
            />
            {errors.church_id && (
              <p className="text-xs text-destructive">{errors.church_id}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sección 2: Cargo y Código */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Briefcase className="h-4 w-4" />
            {t("employees.form.position_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="position">
              {t("employees.form.position")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="position"
              value={form.position}
              onChange={(e) => set("position", e.target.value)}
              placeholder={t("employees.form.position_placeholder")}
            />
            {errors.position && (
              <p className="text-xs text-destructive">{errors.position}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="department">
              {t("employees.form.department")}
            </Label>
            <Input
              id="department"
              value={form.department ?? ""}
              onChange={(e) => set("department", e.target.value)}
              placeholder={t("employees.form.department_placeholder")}
            />
            {errors.department && (
              <p className="text-xs text-destructive">{errors.department}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="employee_code">
              {t("employees.form.employee_code")}
            </Label>
            <InputGroup>
              <InputGroupInput
                id="employee_code"
                value={form.employee_code ?? ""}
                onChange={(e) => set("employee_code", e.target.value)}
                placeholder="EMP-12345"
                className="font-mono"
              />
              <InputGroupButton
                type="button"
                variant="outline"
                onClick={handleGenerateEmployeeCode}
                title={t("employees.form.generate_code")}
              >
                <Sparkles className="size-4" />
              </InputGroupButton>
            </InputGroup>
            {errors.employee_code && (
              <p className="text-xs text-destructive">{errors.employee_code}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status">
              {t("employees.form.status")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as EmployeeStatus)}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(EMPLOYEE_STATUS_LABELS).map(([value, labelKey]) => (
                  <SelectItem key={value} value={value}>
                    {t(labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="text-xs text-destructive">{errors.status}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sección 3: Jornada y Horarios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4" />
            {t("employees.form.schedule_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="hire_date">
              {t("employees.form.hire_date")}
            </Label>
            <Input
              id="hire_date"
              type="date"
              value={form.hire_date ?? ""}
              onChange={(e) => set("hire_date", e.target.value)}
            />
            {errors.hire_date && (
              <p className="text-xs text-destructive">{errors.hire_date}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="work_schedule">
              {t("employees.form.work_schedule")}
            </Label>
            <Input
              id="work_schedule"
              value={form.work_schedule ?? ""}
              onChange={(e) => set("work_schedule", e.target.value)}
              placeholder={t("employees.form.work_schedule_placeholder")}
            />
            {errors.work_schedule && (
              <p className="text-xs text-destructive">{errors.work_schedule}</p>
            )}
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="notes">
              {t("employees.form.notes")}
            </Label>
            <Textarea
              id="notes"
              value={form.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
              rows={3}
              placeholder={t("employees.form.notes_placeholder")}
            />
            {errors.notes && (
              <p className="text-xs text-destructive">{errors.notes}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Botones de acción */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create"
            ? t("employees.actions.create")
            : t("employees.actions.save_changes")}
        </Button>
      </div>
    </form>
  )
}
