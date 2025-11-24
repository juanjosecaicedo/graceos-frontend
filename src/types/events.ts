import { BaseFilters } from "./Api"

export interface Root {
  data: Event[]
  total: number
  page: number
  perPage: number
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
  status: "programado" | "completado" | "cancelado"
  createdAt: string
  updatedAt: string
}

//Pick Alternativa - inversa a Omit
export type EventCreateData = Omit<Event, 'id' | 'createdAt' | 'updatedAt'>
export interface EventUpdateData extends Partial<EventCreateData> {
  id: number
}

export interface EventFilters {
  search?: string
  page?: number
  perPage?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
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

export interface Filters extends BaseFilters { }