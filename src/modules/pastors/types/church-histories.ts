import { ApiCollection, ApiResource } from "@/types/Api"
import type { ChurchRef } from "@/modules/contracts/types"

export interface ChurchHistoryAttributes {
  pastor_id: number
  church_id: number | null
  church_name: string
  church_location: string | null
  role: string
  start_date: string
  end_date: string | null
  is_current: boolean
  reason_for_leaving: string | null
  notes: string | null
  church: ChurchRef | null
  created_at: string
  updated_at: string
}

export type ChurchHistoryResource = ApiResource<ChurchHistoryAttributes>
export type ChurchHistoriesCollection = ApiCollection<ChurchHistoryAttributes>

export interface ChurchHistoryCreateData {
  pastor_id: number
  church_id?: number | null
  church_name: string
  church_location?: string | null
  role: string
  start_date: string
  end_date?: string | null
  is_current?: boolean
  reason_for_leaving?: string | null
  notes?: string | null
}

export interface ChurchHistoryUpdateData extends Partial<Omit<ChurchHistoryCreateData, "pastor_id">> {
  id: string | number
}

