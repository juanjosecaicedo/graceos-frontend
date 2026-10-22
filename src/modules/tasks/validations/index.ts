import { z } from "zod";

export const taskFormSchema = z.object({
  church_id: z.number({ error: "La iglesia es obligatoria" }),
  title: z
    .string({ error: "El título es obligatorio" })
    .min(1, "El título es obligatorio")
    .max(80, "El título no puede exceder 80 caracteres"),
  description: z
    .string()
    .max(280, "La descripción no puede exceder 280 caracteres")
    .optional()
    .nullable()
    .or(z.literal("")),
  status: z.enum(['backlog', 'todo', 'in_progress', 'in_review', 'done']).default('backlog'),
  task_tag_id: z.number().nullable().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  health: z.enum(['not_started', 'on_track', 'at_risk', 'blocked', 'waiting']).default('not_started'),
  assigned_to: z.number().nullable().optional(),
  due_date: z.string().nullable().optional(),
  completion_percentage: z.number().min(0).max(100).default(0),
  linked_to_type: z.string().nullable().optional(),
  linked_to_id: z.number().nullable().optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const taskTagFormSchema = z.object({
  church_id: z.number({error: "La iglesia es obligatoria" }),
  name: z
    .string({ error: "El nombre es obligatorio" })
    .min(1, "El nombre es obligatorio")
    .max(80, "El nombre no puede exceder 80 caracteres"),
  color: z.string().min(1, "El color es obligatorio").default("#3B82F6"),
  description: z.string().max(255).optional().nullable().or(z.literal("")),
  is_active: z.boolean().default(true),
});

export type TaskTagFormValues = z.infer<typeof taskTagFormSchema>;
