import { ApiCollection, ApiResource } from "@/types/Api";
import { FileResource } from "@/modules/storage-manager/types/files";
import type { NotificationRecipients } from "@/types/notifications";

// Enums
export type EventStatus = 'active' | 'inactive' | 'completed' | 'cancelled' | 'draft';
export type EventRegistrationStatus = 'pending' | 'confirmed' | 'waitlisted' | 'cancelled' | 'attended';
export type EventRegistrationPaymentStatus = 'free' | 'pending' | 'partial' | 'paid' | 'refunded';
export type EventLocationType = 'in_person' | 'online' | 'hybrid';
export type EventTargetAudience = 'general' | 'youth' | 'kids' | 'men' | 'women' | 'couples' | 'seniors';

export interface EventAttributes {
  title: string;
  description: string;
  category: string | null;
  start_date: string;
  end_date: string;
  status: EventStatus | string;
  location: string;
  expected_attendees: number | null;
  notification_recipients: NotificationRecipients;
  file_id: number | null;
  file: { data: FileResource } | null;
  church_id: number;

  // Nuevos campos de Precio, Registro y Audiencia
  is_paid: boolean;
  price: number;
  currency?: string;
  requires_registration: boolean;
  max_capacity?: number | null;
  registration_start_date?: string | null;
  registration_end_date?: string | null;
  allow_guest_registration: boolean;
  target_audience: EventTargetAudience;
  location_type: EventLocationType;
  meeting_link?: string | null;
  is_public: boolean;

  // Estadísticas calculadas devueltas por la API
  registered_count: number;
  available_spots?: number;
  is_full: boolean;
  is_registration_open: boolean;

  // Detección de choques / conflictos
  has_conflict?: boolean;
  conflicts_with?: Array<{
    id: number;
    title: string;
    start_date?: string;
    end_date?: string;
    status?: string;
    location?: string;
  }>;

  created_at: string;
  updated_at: string;
}

export type EventResource = ApiResource<EventAttributes>;
export type EventsCollection = ApiCollection<EventAttributes>;

export interface EventCreateData {
  title: string;
  description: string;
  category?: string;
  start_date: string;
  end_date: string;
  status?: string;
  location: string;
  expected_attendees?: number | null;
  file_id?: number | null;
  church_id: number;
  notification_recipients: NotificationRecipients;

  is_paid?: boolean;
  price?: number;
  currency?: string;
  requires_registration?: boolean;
  max_capacity?: number | null;
  registration_start_date?: string | null;
  registration_end_date?: string | null;
  allow_guest_registration?: boolean;
  target_audience?: EventTargetAudience;
  location_type?: EventLocationType;
  meeting_link?: string | null;
  is_public?: boolean;
}

export interface EventUpdateData extends Partial<EventCreateData> {
  id: number | string;
}

export interface EventFilters {
  search?: string;
  church_id?: number;
  start_date?: string;
  end_date?: string;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

// Event Registration Model
export interface EventRegistration {
  id: string;
  event_id: number;
  church_id: number;
  member_id?: number | null;
  registration_code: string;
  registrant_type: 'member' | 'guest';
  guest_name?: string | null;
  guest_email?: string | null;
  guest_phone?: string | null;
  guest_document_id?: string | null;
  status: EventRegistrationStatus;
  payment_status: EventRegistrationPaymentStatus;
  total_price: number;
  amount_paid: number;
  balance_due: number;
  is_paid_in_full: boolean;
  notes?: string | null;
  registered_at: string;
  checked_in_at?: string | null;

  event?: EventResource | EventAttributes;
  member?: {
    id: number;
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
  } | null;
}

export type EventRegistrationResource = ApiResource<EventRegistration>;
export type EventRegistrationsCollection = ApiCollection<EventRegistration>;

export interface CheckInResponse {
  message: string;
  already_checked_in?: boolean;
  data: EventRegistrationResource;
}

export interface EventRegistrationFilters {
  search?: string;
  event_id?: string | number;
  status?: EventRegistrationStatus | string;
  payment_status?: EventRegistrationPaymentStatus | string;
  registrant_type?: 'member' | 'guest' | string;
  church_id?: number;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface EventRegistrationCreateData {
  event_id: number;
  church_id?: number;
  member_id?: number | null;
  registrant_type: 'member' | 'guest';
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  guest_document_id?: string;
  notes?: string;
  amount_paid?: number;
}

export interface EventRegistrationUpdateData extends Partial<EventRegistrationCreateData> {
  id: string | number;
  status?: EventRegistrationStatus;
  payment_status?: EventRegistrationPaymentStatus;
}

// Event Settings (Configuración Global)
export interface EventsConfiguration {
  events_enabled: boolean;
  events_allow_public_registration: boolean;
  events_allow_guest_registration: boolean;
  events_auto_confirm_free: boolean;
  events_send_reminders: boolean;
  events_reminder_days_before: number;
  events_mobile_visible_statuses: EventStatus[];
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

// Planeación Anual de Eventos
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

