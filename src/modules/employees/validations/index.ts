import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"

export const getEmployeeSchema = (t: TFunction) =>
  z.object({
    member_id: z
      .number({ error: t("employees.validation.member_required") })
      .min(1, { message: t("employees.validation.member_required") }),
    church_id: z
      .number({ error: t("employees.validation.church_required") })
      .min(1, { message: t("employees.validation.church_required") }),
    position: z
      .string()
      .trim()
      .min(1, { message: t("employees.validation.position_required") }),
    department: z.string().optional(),
    employee_code: z.string().optional(),
    status: z.enum(["active", "inactive", "terminated", "on_leave"]),
    hire_date: z
      .string()
      .min(1, { message: t("employees.validation.hire_date_required") }),
    work_schedule: z.string().optional(),
    notes: z.string().optional(),
  })

export const employeeSchema = getEmployeeSchema((k) => k)
export type EmployeeFormValues = z.infer<typeof employeeSchema>

