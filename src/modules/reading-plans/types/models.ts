import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type ReadingPlanCategory = "devotional" | "bible_book" | "topical" | "new_believer";

export interface ReadingPlanDayAttributes {
  reading_plan_id: number;
  day_number: number;
  title: string;
  scripture_reference: string;
  devotional_content: string;
  reflection_question: string | null;
  created_at: string;
}

export type ReadingPlanDayResource = ApiResource<ReadingPlanDayAttributes>;

export interface ReadingPlanAttributes {
  church_id: number | null;
  is_global: boolean;
  title: string;
  description: string | null;
  duration_days: number;
  category: ReadingPlanCategory;
  is_published: boolean;
  days_count?: number;
  days?: ReadingPlanDayResource[];
  created_at: string;
  updated_at: string;
}

export type ReadingPlanResource = ApiResource<ReadingPlanAttributes>;
export type ReadingPlansCollection = ApiCollection<
  ReadingPlanAttributes,
  ApiMeta<ReadingPlanResource>
>;
