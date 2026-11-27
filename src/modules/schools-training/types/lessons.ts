import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface LessonFileSummary {
  id: number;
  name: string;
  original_name: string;
  file_type: string;
  file_extension: string;
  size: number;
  url: string;
}

export interface CourseLessonAttributes {
  name: string;
  content: string | null;
  order: number;
  duration_minutes: number;
  is_published: boolean;
  video_url: string | null;
  video_file_id?: number | null;
  video_file?: LessonFileSummary | null;
  thumbnail_file_id?: number | null;
  thumbnail_file?: LessonFileSummary | null;
  resource_file_ids?: number[];
  resources?: LessonFileSummary[];
  video_views_total?: number;
  video_unique_viewers_count?: number;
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
  video_file_id?: number | null;
  thumbnail_file_id?: number | null;
  resource_file_ids?: number[];
  course_id: number;
}

export interface UpdateLessonData extends Partial<CreateLessonData> {
  id: string | number;
}

