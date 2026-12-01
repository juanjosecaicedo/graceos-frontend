"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useEmployeesMutations } from "@/modules/employees/hooks/useEmployeesMutations"
import { EmployeeCreateData, EmployeeResource } from "@/modules/employees/types"
import { EmployeeFormValues, getEmployeeSchema } from "@/modules/employees/validations"
import { EmployeeMemberSection } from "./form/employee-member-section"
import { EmployeePositionSection } from "./form/employee-position-section"
import { EmployeeScheduleSection } from "./form/employee-schedule-section"

interface Props {
  employee?: EmployeeResource
  mode: "create" | "edit"
}

export function EmployeeForm({ employee, mode }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update } = useEmployeesMutations()
  const a = employee?.attributes

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(getEmployeeSchema(t)),
    defaultValues: {
      member_id: a?.member_id ?? 0,
      church_id: a?.church_id ?? 0,
      employee_code: a?.employee_code ?? "",
      position: a?.position ?? "",
      department: a?.department ?? "",
      status: a?.status ?? "active",
      hire_date: a?.hire_date ?? "",
      work_schedule: a?.work_schedule ?? "",
      notes: a?.notes ?? "",
    },
  })

  const isSubmitting = create.isPending || update.isPending

  const onSubmit = async (values: EmployeeFormValues) => {
    const payload: EmployeeCreateData = {
      ...values,
      employee_code: values.employee_code || undefined,
      department: values.department || undefined,
      work_schedule: values.work_schedule || undefined,
      notes: values.notes || undefined,
    }
    try {
      if (mode === "create") {
        await create.mutateAsync(payload)
        router.push("/employees")
      } else if (employee) {
        const { member_id: _memberId, ...rest } = payload
        void _memberId
        await update.mutateAsync({ id: employee.id, ...rest })
        router.push(`/employees/${employee.id}`)
      }
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, unknown> } })?.details?.errors ?? {}
      for (const [key, msgs] of Object.entries(details)) {
        form.setError(key as keyof EmployeeFormValues, {
          type: "server",
          message: Array.isArray(msgs) ? String(msgs[0]) : String(msgs),
        })
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <EmployeeMemberSection form={form} isEdit={mode === "edit"} />
      <EmployeePositionSection form={form} />
      <EmployeeScheduleSection form={form} />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("employees.actions.create") : t("employees.actions.save_changes")}
        </Button>
      </div>
    </form>
  )
}
