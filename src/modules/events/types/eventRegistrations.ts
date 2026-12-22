import { ApiCollection, ApiResource } from "@/types/Api";
import {
  EventAttributes,
  EventRegistrationPaymentStatus,
  EventRegistrationStatus,
  EventResource,
} from "./eventCore";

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
    color?: string;
    avatar_url?: string | null;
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
