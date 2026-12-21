import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export interface AttendanceMemberData {
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  address: string | null
  color: string
  avatar_url?: string | null
}

export interface AttendanceServiceData {
  name: string
  description: string | null
}

export interface AttendanceEventData {
  title: string
  description: string | null
}

export interface AttendanceAttributes {
  member_id: number
  service_id: number | null
  event_id: number | null
  member: { data: AttendanceMemberData } | null
  service: { data: AttendanceServiceData } | null
  event: { data: AttendanceEventData } | null
  church: { data: ChurchData } | null
  created_at: string
  updated_at: string
}

export type AttendanceResource = ApiResource<AttendanceAttributes>
export type AttendancesCollection = ApiCollection<AttendanceAttributes>

export interface Filters extends BaseFilters {
  service_id?: number
  event_id?: number
  member_id?: number
  church_id?: number
}

export interface CreateData {
  member_id: number
  service_id?: number | null
  event_id?: number | null
}

export interface BulkCreateData {
  service_id?: number | null
  event_id?: number | null
  member_ids: number[]
}

export interface ChurchData {
  name: string
  address: string
  email: string
  id?: string | number
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}

export interface ScanQrAttendanceData {
  qr_token: string
  service_id?: number
  event_id?: number
  date?: string
}
