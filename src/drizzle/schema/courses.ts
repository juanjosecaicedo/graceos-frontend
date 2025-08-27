import { mysqlTable, int, varchar, text, boolean, date, mysqlEnum, decimal } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers"
import { relations } from "drizzle-orm"
import { members, churches } from "@/drizzle/schema"

// Cursos de formación
export const courses = mysqlTable("courses", {
  id,
  churchId: int("church_id"),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  level: mysqlEnum("level", ["basico", "intermedio", "avanzado"]).default("basico"),
  status: mysqlEnum("status", ["borrador", "publicado", "archivado"]).default("borrador"),
  createdAt,
  updatedAt,
})

// Lecciones del curso
export const courseLessons = mysqlTable("course_lessons", {
  id,
  courseId: int("course_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content"),
  order: int("order_index").default(1),
  durationMinutes: int("duration_minutes").default(0),
  isPublished: boolean("is_published").default(true),
  createdAt,
  updatedAt,
})

// Inscripciones de miembros a cursos
export const courseEnrollments = mysqlTable("course_enrollments", {
  id,
  courseId: int("course_id").notNull(),
  memberId: int("member_id").notNull(),
  enrolledAt: date("enrolled_at").notNull(),
  status: mysqlEnum("status", ["activo", "completado", "cancelado"]).default("activo"),
  completedAt: date("completed_at"),
  progress: decimal("progress", { precision: 5, scale: 2 }).default("0.00"), // 0 - 100
  createdAt,
  updatedAt,
})

// Progreso por lección para una inscripción
export const lessonProgress = mysqlTable("lesson_progress", {
  id,
  enrollmentId: int("enrollment_id").notNull(),
  lessonId: int("lesson_id").notNull(),
  completed: boolean("completed").default(false),
  completedAt: date("completed_at"),
  createdAt,
  updatedAt,
})

// Relaciones
export const courseRelations = relations(courses, ({ many, one }) => ({
  lessons: many(courseLessons),
  enrollments: many(courseEnrollments),
  church: one(churches, {
    fields: [courses.churchId],
    references: [churches.id],
  }),
}))

export const courseLessonRelations = relations(courseLessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [courseLessons.courseId],
    references: [courses.id],
  }),
  progresses: many(lessonProgress),
}))

export const courseEnrollmentRelations = relations(courseEnrollments, ({ one, many }) => ({
  course: one(courses, {
    fields: [courseEnrollments.courseId],
    references: [courses.id],
  }),
  member: one(members, {
    fields: [courseEnrollments.memberId],
    references: [members.id],
  }),
  progresses: many(lessonProgress),
}))

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  enrollment: one(courseEnrollments, {
    fields: [lessonProgress.enrollmentId],
    references: [courseEnrollments.id],
  }),
  lesson: one(courseLessons, {
    fields: [lessonProgress.lessonId],
    references: [courseLessons.id],
  }),
}))

export type Course = typeof courses.$inferSelect
export type NewCourse = typeof courses.$inferInsert

export type CourseLesson = typeof courseLessons.$inferSelect
export type NewCourseLesson = typeof courseLessons.$inferInsert

export type CourseEnrollment = typeof courseEnrollments.$inferSelect
export type NewCourseEnrollment = typeof courseEnrollments.$inferInsert

export type LessonProgress = typeof lessonProgress.$inferSelect
export type NewLessonProgress = typeof lessonProgress.$inferInsert
