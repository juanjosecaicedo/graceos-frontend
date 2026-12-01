import { ApiCollection, ApiResource } from "@/types/Api";

export const PAYMENT_METHODS = ["cash", "transfer", "card", "check", "other"] as const;
export const PAYMENT_STATUSES = ["completed", "pending", "cancelled"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface NestedMemberData {
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface EventCollectionPaymentAttributes {
  person_name: string | null;
  amount: string;
  payment_date: string;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  notes: string | null;
  event_collection_id: number;
  member_id: number | null;
  member: {
    data: NestedMemberData;
  } | null;
  created_at: string;
  updated_at: string;
}

export type EventCollectionPaymentResource = ApiResource<EventCollectionPaymentAttributes>;
export type EventCollectionPaymentCollection = ApiCollection<EventCollectionPaymentAttributes>;

export interface EventCollectionPaymentFilters {
  event_collection_id?: number;
  status?: PaymentStatus;
  payment_method?: PaymentMethod;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface EventCollectionPaymentCreateData {
  event_collection_id: number;
  person_name?: string;
  member_id?: number;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  notes?: string;
}

export type EventCollectionPaymentUpdateData = Partial<EventCollectionPaymentCreateData>;
