import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type EnrollmentStatus = "active" | "complete" | "canceled";

export interface CourseEnrollmentAttributes {
  enrolled_at: string;
  status: EnrollmentStatus;
  progress: string;
  completed_at: string | null;
  course_id: number;
  member_id: number;
  member_name?: string | null;
  created_at: string;
  updated_at: string;
}

export type CourseEnrollmentResource = ApiResource<CourseEnrollmentAttributes>;
export type CourseEnrollmentsCollection = ApiCollection<CourseEnrollmentAttributes>;

export interface CourseEnrollmentFilters extends BaseFilters {
  course_id?: number;
  member_id?: number;
  status?: string;
}

export interface CreateEnrollmentData {
  enrolled_at: string;
  status: EnrollmentStatus;
  progress: number;
  completed_at?: string | null;
  course_id: number;
  member_id: number;
}

export interface UpdateEnrollmentData extends Partial<CreateEnrollmentData> {
  id: string | number;
}

