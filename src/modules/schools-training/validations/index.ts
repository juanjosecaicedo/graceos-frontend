import { z } from "zod"

export const courseSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  level: z.enum(["basic", "intermediate"] as const, { message: "El nivel es requerido" }),
  status: z.enum(["active", "inactive"] as const, { message: "El estado es requerido" }),
  church_id: z.number().min(1, "La iglesia es requerida"),
})

export type CourseFormData = z.infer<typeof courseSchema>

export const enrollmentSchema = z.object({
  enrolled_at: z.string().min(1, "La fecha de inscripción es requerida"),
  status: z.enum(["active", "complete"] as const, { message: "El estado es requerido" }),
  progress: z.number().min(0).max(100),
  completed_at: z.string().optional(),
  course_id: z.number().min(1, "El curso es requerido"),
  member_id: z.number().min(1, "El miembro es requerido"),
})

export type EnrollmentFormData = z.infer<typeof enrollmentSchema>

export const lessonSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  content: z.string().optional(),
  order: z.number({ message: "El orden es requerido" }).min(1, "El orden es requerido"),
  duration_minutes: z.number({ message: "La duración es requerida" }).min(1, "La duración debe ser al menos 1 minuto"),
  is_published: z.boolean(),
  video_url: z.string().url("URL inválida").optional().or(z.literal("")),
  course_id: z.number({ message: "El curso es requerido" }).min(1, "El curso es requerido"),
})

export type LessonFormData = z.infer<typeof lessonSchema>
