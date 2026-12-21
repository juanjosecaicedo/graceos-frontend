export interface UserChurch {
  id: number
  name: string
  members_count: number
  type: string
  city: string | null
  district_id: number | null
  district_name: string | null
}

export interface UserChurches {
  data: UserChurch[]
  meta: { total_churches: number; total_members: number }
}

export interface DashboardAlerts {
  pending_appointments: number
  low_spiritual_level: number
  unfollowed_visitors: number
}
