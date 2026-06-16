import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export interface SpiritualBreakdown {
  event_attendance: number
  service_attendance: number
  seniority: number
  team: number
  pastor: number
  church_responsible: number
  baptized: number
}

export interface SpiritualTrackingAttributes {
  first_name: string
  last_name: string
  full_name: string
  status: "active" | "inactive"
  membership_date: string
  baptized: boolean
  is_pastor: boolean
  church_id: number
  spiritual_score: number
  spiritual_breakdown: SpiritualBreakdown
}

export type SpiritualTrackingResource = ApiResource<SpiritualTrackingAttributes>
export type SpiritualTrackingCollection = ApiCollection<SpiritualTrackingAttributes>

export interface SpiritualTrackingFilters extends BaseFilters {
  church_id?: number
}
