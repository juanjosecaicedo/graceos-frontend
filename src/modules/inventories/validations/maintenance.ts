import { z } from "zod";

export const getMaintenanceSchema = (t: (key: string) => string) =>
  z.object({
    title: z.string().min(1, { message: t("inventories.validation.title_required") || "El título es obligatorio" }).max(150),
    type: z.enum(["preventive", "corrective", "inspection", "emergency"]),
    status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]),
    performed_by_name: z.string().min(1, { message: t("inventories.validation.performed_by_required") || "El responsable es obligatorio" }).max(150),
    performed_by_id: z.number().optional().nullable(),
    performed_at: z.string().min(1, { message: t("inventories.validation.date_required") || "La fecha es obligatoria" }),
    has_expense: z.boolean().default(false),
    expense_amount: z.union([z.number(), z.string()]).optional().nullable(),
    notes: z.string().optional().nullable(),
    create_task: z.boolean().default(false),
    task_assigned_to: z.number().optional().nullable(),
    task_priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    task_due_date: z.string().optional().nullable(),
    sync_to_finance: z.boolean().default(false),
    expense_category_id: z.number().optional().nullable(),
  });

export type MaintenanceFormData = z.infer<ReturnType<typeof getMaintenanceSchema>>;

