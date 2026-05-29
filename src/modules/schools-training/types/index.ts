import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

// ─── Courses ────────────────────────────────────────────────────────────────

export interface CourseAttributes {
  name: string
  description: string | null
  level: 'basic' | 'intermediate'
  status: 'active' | 'inactive'
  church_id: number
  created_at: string
  updated_at: string
}

export type CourseResource = ApiResource<CourseAttributes>
export type CoursesCollection = ApiCollection<CourseAttributes>

export interface CourseFilters extends BaseFilters {
  church_id?: number
  level?: string
  status?: string
}

export interface CreateCourseData {
  name: string
  description?: string
  level: 'basic' | 'intermediate'
  status: 'active' | 'inactive'
  church_id: number
}

export interface UpdateCourseData extends Partial<CreateCourseData> {
  id: string | number
}

// ─── Course Enrollments ─────────────────────────────────────────────────────

export interface CourseEnrollmentAttributes {
  enrolled_at: string
  status: 'active' | 'complete'
  progress: string
  completed_at: string | null
  course_id: number
  member_id: number
  created_at: string
  updated_at: string
}

export type CourseEnrollmentResource = ApiResource<CourseEnrollmentAttributes>
export type CourseEnrollmentsCollection = ApiCollection<CourseEnrollmentAttributes>

export interface CourseEnrollmentFilters extends BaseFilters {
  course_id?: number
  member_id?: number
  status?: string
}

export interface CreateEnrollmentData {
  enrolled_at: string
  status: 'active' | 'complete'
  progress: number
  completed_at?: string
  course_id: number
  member_id: number
}

export interface UpdateEnrollmentData extends Partial<CreateEnrollmentData> {
  id: string | number
}

// ─── Course Lessons ─────────────────────────────────────────────────────────

export interface CourseLessonAttributes {
  name: string
  content: string | null
  order: number
  duration_minutes: number
  is_published: boolean
  video_url: string | null
  course_id: number
  created_at: string
  updated_at: string
}

export type CourseLessonResource = ApiResource<CourseLessonAttributes>
export type CourseLessonsCollection = ApiCollection<CourseLessonAttributes>

export interface CourseLessonFilters extends BaseFilters {
  course_id?: number
  is_published?: boolean
}

export interface CreateLessonData {
  name: string
  content?: string
  order: number
  duration_minutes: number
  is_published: boolean
  video_url?: string
  course_id: number
}

export interface UpdateLessonData extends Partial<CreateLessonData> {
  id: string | number
}
