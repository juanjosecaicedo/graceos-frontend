import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface CourseLessonProgressAttributes {
  enrollment_id: number;
  lesson_id: number;
  completed: boolean;
  completed_at: string | null;
  video_views_count?: number;
  last_watched_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type CourseLessonProgressResource = ApiResource<CourseLessonProgressAttributes>;
export type CourseLessonProgressCollection = ApiCollection<CourseLessonProgressAttributes>;

export interface CourseLessonProgressFilters extends BaseFilters {
  course_id?: number;
  enrollment_id?: number;
  lesson_id?: number;
  completed?: boolean;
}

export interface CreateLessonProgressData {
  enrollment_id: number;
  lesson_id: number;
  completed?: boolean;
  completed_at?: string | null;
}

export interface UpdateLessonProgressData extends Partial<CreateLessonProgressData> {
  id: string | number;
}

