import { ReadingPlanCategory } from "./models";

export interface ReadingPlanFilters extends Record<string, unknown> {
  search?: string;
  church_id?: number;
  category?: ReadingPlanCategory;
  is_published?: string;
  page?: number;
  per_page?: number;
}

export interface CreateReadingPlanData {
  church_id?: number | null;
  title: string;
  description?: string | null;
  duration_days: number;
  category: ReadingPlanCategory;
  is_published?: boolean;
}

export type UpdateReadingPlanData = Partial<CreateReadingPlanData>;

export interface CreateReadingPlanDayData {
  day_number: number;
  title: string;
  scripture_reference: string;
  devotional_content: string;
  reflection_question?: string | null;
}
