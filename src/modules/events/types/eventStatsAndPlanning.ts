import { EventResource, EventStatus } from "./eventCore";

export interface EventsConfiguration {
  events_enabled: boolean;
  events_allow_public_registration: boolean;
  events_allow_guest_registration: boolean;
  events_auto_confirm_free: boolean;
  events_send_reminders: boolean;
  events_reminder_days_before: number;
  events_mobile_visible_statuses: EventStatus[];
  attendance_auto_enabled: boolean;
  attendance_auto_radius_meters: number;
  attendance_auto_early_arrival_minutes: number;
  attendance_auto_services_enabled: boolean;
  attendance_auto_events_enabled: boolean;
}

export interface RootStatistics {
  data: Statistics;
}

export interface Statistics {
  completedEvents: number;
  upcomingEventsThisWeek: number;
  totalAttendance: number;
  eventsOfMonth: number;
  totalEventsCurrentMonth: number;
  totalEventsPreviousMonth: number;
  growthPercentage: number;
  averageAttendancePerEvent: number;
  attendanceRate: number;
  eventsByMonthChart: EventsByMonthChart[];
}

export interface EventsByMonthChart {
  month: number;
  monthName: string;
  monthShort: string;
  events: number;
}

export interface EventPlanningConflict {
  id: number;
  title: string;
  start_date?: string;
  end_date?: string;
  status?: string;
  location?: string;
}

export interface EventPlanningSummary {
  total_events: number;
  draft_events: number;
  active_events: number;
  completed_events: number;
  conflicts_count: number;
}

export interface EventPlanningData {
  year: number;
  church_id: number | null;
  summary: EventPlanningSummary;
  months: Record<number, EventResource[]>;
  events: EventResource[];
}

export interface EventPlanningFilters {
  year?: number;
  church_id?: number;
  status?: string;
  category?: string;
  only_conflicts?: boolean;
  include_drafts?: boolean;
}

export interface CheckConflictsData {
  church_id: number;
  start_date: string;
  end_date?: string;
  ignore_event_id?: number;
}

export interface CheckConflictsResponse {
  has_conflict: boolean;
  conflicts_count: number;
  conflicts: EventPlanningConflict[];
  message?: string | null;
}
