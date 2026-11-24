import { ApiCollection, ApiResource } from "@/types/Api";
import { FileResource } from "@/modules/storage-manager/types/files";
import type { NotificationRecipients } from "@/types/notifications";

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
  latitude?: string | null;
  longitude?: string | null;
  expected_attendees: number | null;
  notification_recipients: NotificationRecipients;
  file_id: number | null;
  file: { data: FileResource } | null;
  church_id: number;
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
  registered_count: number;
  available_spots?: number;
  is_full: boolean;
  is_registration_open: boolean;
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

export interface EventFilters {
  search?: string;
  church_id?: number;
  start_date?: string;
  end_date?: string;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}
