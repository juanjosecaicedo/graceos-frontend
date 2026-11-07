import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface CourseLessonAttributes {
  name: string;
  content: string | null;
  order: number;
  duration_minutes: number;
  is_published: boolean;
  video_url: string | null;
  course_id: number;
  created_at: string;
  updated_at: string;
}

export type CourseLessonResource = ApiResource<CourseLessonAttributes>;
export type CourseLessonsCollection = ApiCollection<CourseLessonAttributes>;

export interface CourseLessonFilters extends BaseFilters {
  course_id?: number;
  is_published?: boolean;
}

export interface CreateLessonData {
  name: string;
  content?: string | null;
  order: number;
  duration_minutes: number;
  is_published: boolean;
  video_url?: string | null;
  course_id: number;
}

export interface UpdateLessonData extends Partial<CreateLessonData> {
  id: string | number;
}

