import { z } from "zod";

type TranslateFn = (key: string, values?: Record<string, string | number>) => string;

const resolveMessage = (
  tOrLocale: TranslateFn | string | undefined,
  key: string,
  fallback: string
): string => {
  if (typeof tOrLocale === "function") {
    const res = tOrLocale(key);
    return res !== key ? res : fallback;
  }
  return fallback;
};

export const getCourseSchema = (t?: TranslateFn | string) =>
  z.object({
    name: z.string().min(2, resolveMessage(t, "schools.validation.name_min", "Min 2 chars")),
    description: z.string().optional().nullable(),
    level: z.enum(["basic", "intermediate", "advanced"] as const, {
      message: resolveMessage(t, "schools.validation.level_required", "Level required"),
    }),
    status: z.enum(["active", "inactive"] as const, {
      message: resolveMessage(t, "schools.validation.status_required", "Status required"),
    }),
    is_public_to_members: z.boolean(),
    is_under_construction: z.boolean().optional(),
    thumbnail_file_id: z.number().optional().nullable(),
    church_id: z.number().min(1, resolveMessage(t, "schools.validation.church_required", "Church required")),
    tutor_ids: z.array(z.number()).optional(),
  });

export const getEnrollmentSchema = (t?: TranslateFn | string) =>
  z.object({
    enrolled_at: z.string().min(1, resolveMessage(t, "schools.validation.enrolled_at_required", "Date required")),
    status: z.enum(["active", "complete", "canceled"] as const, {
      message: resolveMessage(t, "schools.validation.status_required", "Status required"),
    }),
    progress: z.number().min(0).max(100),
    completed_at: z.string().optional().nullable(),
    course_id: z.number().min(1, resolveMessage(t, "schools.validation.course_required", "Course required")),
    member_id: z.number().min(1, resolveMessage(t, "schools.validation.member_required", "Member required")),
  });

export const getBatchEnrollmentSchema = (t?: TranslateFn | string) =>
  z.object({
    course_id: z.number().min(1, resolveMessage(t, "schools.validation.course_required", "Course required")),
    member_ids: z.array(z.number()).min(1, resolveMessage(t, "schools.validation.member_required", "Member required")),
    enrolled_at: z.string().min(1, resolveMessage(t, "schools.validation.enrolled_at_required", "Date required")),
    status: z.enum(["active", "complete", "canceled"] as const, {
      message: resolveMessage(t, "schools.validation.status_required", "Status required"),
    }),
    notify_students: z.boolean(),
  });

export const getLessonSchema = (t?: TranslateFn | string) =>
  z.object({
    name: z.string().min(2, resolveMessage(t, "schools.validation.name_min", "Min 2 chars")),
    content: z.string().optional().nullable(),
    order: z.number().min(1, resolveMessage(t, "schools.validation.order_required", "Order required")),
    duration_minutes: z.number().min(1, resolveMessage(t, "schools.validation.duration_min", "Min 1 minute")),
    is_published: z.boolean(),
    video_url: z.string().url(resolveMessage(t, "schools.validation.invalid_url", "Invalid URL")).optional().or(z.literal("")).nullable(),
    video_file_id: z.number().optional().nullable(),
    thumbnail_file_id: z.number().optional().nullable(),
    resource_file_ids: z.array(z.number()).optional(),
    course_id: z.number().min(1, resolveMessage(t, "schools.validation.course_required", "Course required")),
  });

export const buildCourseSchema = getCourseSchema;
export const buildEnrollmentSchema = getEnrollmentSchema;
export const buildLessonSchema = getLessonSchema;

export const courseSchema = getCourseSchema();
export type CourseFormData = z.infer<typeof courseSchema>;

export const enrollmentSchema = getEnrollmentSchema();
export type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

export const batchEnrollmentSchema = getBatchEnrollmentSchema();
export type BatchEnrollmentFormData = z.infer<typeof batchEnrollmentSchema>;

export const lessonSchema = getLessonSchema();
export type LessonFormData = z.infer<typeof lessonSchema>;
