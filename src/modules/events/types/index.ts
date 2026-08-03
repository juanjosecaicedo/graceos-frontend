import { ApiCollection, ApiResource } from "@/types/Api";
import { FileResource } from "@/modules/storage-manager/types/files";

export type NotificationRecipientOption =
  | "all"
  | "local_church"
  | "districts"
  | "district_coordinators"
  | "members"
  | "churches"
  | "teams"
  | "team_leaders"
  | "church_leaders"
  | "responsible"
  | "shepherds"

export interface NotificationRecipients {
  option: NotificationRecipientOption
  district_ids?: number[]
  district_coordinator_ids?: number[]
  member_ids?: number[]
  church_ids?: number[]
  team_ids?: number[]
  team_leader_ids?: number[]
  church_leader_ids?: number[]
  responsible_ids?: number[]
  shepherd_ids?: number[]
}

export interface EventAttributes {
  title: string
  description: string
  category: string | null
  start_date: string
  end_date: string
  status: string
  location: string
  expected_attendees: number | null
  notification_recipients: NotificationRecipients
  file_id: number | null
  file: { data: FileResource } | null
  church_id: number
  created_at: string
  updated_at: string
}

export type EventResource = ApiResource<EventAttributes>
export type EventsCollection = ApiCollection<EventAttributes>

export interface EventCreateData {
  title: string
  description: string
  category?: string
  start_date: string
  end_date: string
  status?: string
  location: string
  expected_attendees?: number
  file_id?: number | null
  church_id: number
  notification_recipients: NotificationRecipients
}

export interface EventUpdateData extends Partial<EventCreateData> {
  id: number | string
}

export interface EventFilters {
  search?: string
  church_id?: number
  /** Range-overlap filter for the calendar view, format "yyyy-MM-dd HH:mm:ss". */
  start_date?: string
  end_date?: string
  page?: number
  per_page?: number
  [key: string]: unknown
}

export interface RootStatistics {
  data: Statistics
}

export interface Statistics {
  completedEvents: number
  upcomingEventsThisWeek: number
  totalAttendance: number
  eventsOfMonth: number
  totalEventsCurrentMonth: number
  totalEventsPreviousMonth: number
  growthPercentage: number
  averageAttendancePerEvent: number
  attendanceRate: number
  eventsByMonthChart: EventsByMonthChart[]
}

export interface EventsByMonthChart {
  month: number
  monthName: string
  monthShort: string
  events: number
}
