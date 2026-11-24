import type { NotificationRecipients } from "@/types/notifications";
import {
  EventLocationType,
  EventRegistrationPaymentStatus,
  EventRegistrationStatus,
  EventTargetAudience,
} from "./eventCore";

export interface EventCreateData {
  title: string;
  description: string;
  category?: string;
  start_date: string;
  end_date: string;
  status?: string;
  location: string;
  latitude?: string | null;
  longitude?: string | null;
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
