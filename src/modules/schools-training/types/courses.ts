import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";
import { LessonFileSummary } from "./lessons";

export type CourseLevel = "basic" | "intermediate" | "advanced";
export type CourseStatus = "active" | "inactive";
export type CourseSortOption = "recent" | "name" | "students" | "completion";

export interface CourseTutorSummary {
  avatar_url?: string | null;
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string | null;
  color?: string | null;
}

export interface CourseAttributes {
  name: string;
  description: string | null;
  level: CourseLevel;
  status: CourseStatus;
  is_public_to_members: boolean;
  is_under_construction?: boolean;
  thumbnail_file_id?: number | null;
  thumbnail_file?: LessonFileSummary | null;
  church_id: number;
  tutor_ids?: number[];
  tutors?: CourseTutorSummary[];
  lessons_count?: number;
  published_lessons_count?: number;
  duration_minutes?: number;
  enrollments_count?: number;
  average_progress?: number;
  created_at: string;
  updated_at: string;
}

export interface CourseMetricSummary {
  lessonsCount: number;
  publishedLessonsCount: number;
  durationMinutes: number;
  studentsCount: number;
  avgCompletion: number;
}

export interface CoursesGlobalMetrics {
  totalCourses: number;
  activeCourses: number;
  inactiveCourses: number;
  basicCourses: number;
  intermediateCourses: number;
  advancedCourses: number;
  totalStudents: number;
  studentsThisMonth: number;
  publishedLessons: number;
  coursesWithLessons: number;
  avgCompletion: number;
}

export type CourseResource = ApiResource<CourseAttributes>;
export type CoursesCollection = ApiCollection<CourseAttributes>;

export interface CourseFilters extends BaseFilters {
  church_id?: number;
  level?: string;
  status?: string;
  tutor_id?: number;
}

export interface CreateCourseData {
  name: string;
  description?: string | null;
  level: CourseLevel;
  status: CourseStatus;
  is_public_to_members?: boolean;
  is_under_construction?: boolean;
  thumbnail_file_id?: number | null;
  church_id: number;
  tutor_ids?: number[];
}

export interface UpdateCourseData extends Partial<CreateCourseData> {
  id: string | number;
}
