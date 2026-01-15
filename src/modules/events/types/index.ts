import { BaseFilters, BaseRootResponse } from "@/types/Api";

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
  districtIds?: number[]
  districtCoordinatorIds?: number[]
  memberIds?: number[]
  churchIds?: number[]
  teamIds?: number[]
  teamLeaderIds?: number[]
  churchLeaderIds?: number[]
  responsibleIds?: number[]
  shepherdIds?: number[]
}

export interface Root extends BaseRootResponse {
  data: Event[]
}

export interface Event {
  id: number | string
  churchId?: number
  title: string
  description: string
  category: "culto" | "reunión" | "retiro" | "conferencia" | "evento_especial" | "taller" | "otro"
  start: string
  end: string
  location: string
  expectedAttendees: number
  church?: {
    id: number
    name: string
    phone: string
    address: string
  }
  fileId?: number
  file?: {
    id: number
    name: string
    type: string
    size: number
    url: string
  }
  notificationRecipients: NotificationRecipients
  createdAt: string
  updatedAt: string
}

//Pick Alternativa - inversa a Omit
export type EventCreateData = Omit<Event, 'id' | 'church' | 'createdAt' | 'updatedAt' | 'file'>
export interface EventUpdateData extends Partial<EventCreateData> {
  id: number
}

export interface EventFilters extends BaseFilters {
  search?: string
  churchId?: number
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