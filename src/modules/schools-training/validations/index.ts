import { z } from "zod"

const messages = {
  es: {
    name: "El nombre debe tener al menos 2 caracteres",
    level: "El nivel es requerido",
    status: "El estado es requerido",
    church: "La iglesia es requerida",
    enrolled_at: "La fecha de inscripción es requerida",
    course: "El curso es requerido",
    member: "El miembro es requerido",
    order: "El orden es requerido",
    duration_required: "La duración es requerida",
    duration_min: "La duración debe ser al menos 1 minuto",
    invalid_url: "URL inválida",
  },
  en: {
    name: "Name must be at least 2 characters long",
    level: "Level is required",
    status: "Status is required",
    church: "Church is required",
    enrolled_at: "Enrollment date is required",
    course: "Course is required",
    member: "Member is required",
    order: "Order is required",
    duration_required: "Duration is required",
    duration_min: "Duration must be at least 1 minute",
    invalid_url: "Invalid URL",
  },
} as const

export const buildCourseSchema = (locale: keyof typeof messages = "es") => {
  const m = messages[locale] ?? messages.es

  return z.object({
    name: z.string().min(2, m.name),
    description: z.string().optional(),
    level: z.enum(["basic", "intermediate"] as const, { message: m.level }),
    status: z.enum(["active", "inactive"] as const, { message: m.status }),
    church_id: z.number().min(1, m.church),
  })
}

export const buildEnrollmentSchema = (locale: keyof typeof messages = "es") => {
  const m = messages[locale] ?? messages.es

  return z.object({
    enrolled_at: z.string().min(1, m.enrolled_at),
    status: z.enum(["active", "complete"] as const, { message: m.status }),
    progress: z.number().min(0).max(100),
    completed_at: z.string().optional(),
    course_id: z.number().min(1, m.course),
    member_id: z.number().min(1, m.member),
  })
}

export const buildLessonSchema = (locale: keyof typeof messages = "es") => {
  const m = messages[locale] ?? messages.es

  return z.object({
    name: z.string().min(2, m.name),
    content: z.string().optional(),
    order: z.number({ message: m.order }).min(1, m.order),
    duration_minutes: z.number({ message: m.duration_required }).min(1, m.duration_min),
    is_published: z.boolean(),
    video_url: z.string().url(m.invalid_url).optional().or(z.literal("")),
    course_id: z.number({ message: m.course }).min(1, m.course),
  })
}

export const courseSchema = buildCourseSchema()
export type CourseFormData = z.infer<typeof courseSchema>

export const enrollmentSchema = buildEnrollmentSchema()
export type EnrollmentFormData = z.infer<typeof enrollmentSchema>

export const lessonSchema = buildLessonSchema()
export type LessonFormData = z.infer<typeof lessonSchema>
