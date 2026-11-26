import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type CourseLevel = "basic" | "intermediate" | "advanced";
export type CourseStatus = "active" | "inactive";

export interface CourseTutorSummary {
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
  church_id: number;
  tutor_ids?: number[];
  tutors?: CourseTutorSummary[];
  created_at: string;
  updated_at: string;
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
  church_id: number;
  tutor_ids?: number[];
}

export interface UpdateCourseData extends Partial<CreateCourseData> {
  id: string | number;
}

