import { z } from "zod";

type Translator = (key: string, options?: Record<string, unknown>) => string;

export const getTaskFormSchema = (t: Translator) =>
  z.object({
    church_id: z.number({
      error: t("tasks.form.church_required"),
    }),
    title: z
      .string({ error: t("tasks.form.title_required") })
      .min(1, t("tasks.form.title_required"))
      .max(80, t("tasks.form.title_max")),
    description: z
      .string()
      .max(280, t("tasks.form.description_max"))
      .optional()
      .nullable()
      .or(z.literal("")),
    status: z
      .enum(["backlog", "todo", "in_progress", "in_review", "done"])
      .default("backlog"),
    task_tag_id: z.number().nullable().optional(),
    priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    health: z
      .enum(["not_started", "on_track", "at_risk", "blocked", "waiting"])
      .default("not_started"),
    assigned_to: z.number().nullable().optional(),
    due_date: z.string().nullable().optional(),
    completion_percentage: z.number().min(0).max(100).default(0),
    linked_to_type: z.string().nullable().optional(),
    linked_to_id: z.number().nullable().optional(),
  });

export const taskFormSchema = getTaskFormSchema((k) => k);
export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const getTaskTagFormSchema = (t: Translator) =>
  z.object({
    church_id: z.number({
      error: t("tasks.tags.church_required"),
    }),
    name: z
      .string({ error: t("tasks.tags.name_required") })
      .min(1, t("tasks.tags.name_required"))
      .max(80, t("tasks.tags.name_max")),
    color: z.string().min(1, t("tasks.tags.color_required")).default("#3B82F6"),
    description: z.string().max(255).optional().nullable().or(z.literal("")),
    is_active: z.boolean().default(true),
  });

export const taskTagFormSchema = getTaskTagFormSchema((k) => k);
export type TaskTagFormValues = z.infer<typeof taskTagFormSchema>;
