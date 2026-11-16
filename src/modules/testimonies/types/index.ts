import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type TestimonyCategory = "healing" | "provision" | "salvation" | "family" | "answered_prayer" | "other";
export type TestimonyStatus = "pending" | "approved" | "rejected";
export type TestimonyModerateAction = "approve" | "reject";

export interface TestimonyAttributes {
  church_id: number;
  member_id: number | null;
  title: string;
  content: string;
  category: TestimonyCategory;
  is_anonymous: boolean;
  status: TestimonyStatus;
  approved_by: number | null;
  approved_at: string | null;
  encouragements_count: number;
  member?: { id: number; full_name: string; email?: string | null; phone?: string | null } | null;
  created_at: string;
  updated_at: string;
}

export type TestimonyResource = ApiResource<TestimonyAttributes>;
export type TestimoniesCollection = ApiCollection<TestimonyAttributes, ApiMeta<TestimonyResource>>;

export interface TestimonyFilters extends Record<string, unknown> {
  church_id?: number;
  status?: TestimonyStatus;
  category?: TestimonyCategory;
  search?: string;
  page?: number;
  per_page?: number;
}

export const testimonyKeys = {
  all: ["testimonies"] as const,
  lists: () => ["testimonies", "lists"] as const,
  list: (f: TestimonyFilters) => ["testimonies", "lists", f] as const,
};
