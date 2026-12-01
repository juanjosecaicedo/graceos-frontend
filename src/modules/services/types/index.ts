import { ChurchAttributes } from "@/modules/churches/types";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type ServiceExceptionType = "cancelled" | "replaced_by_event" | "rescheduled";

export interface ServiceExceptionAttributes {
  id?: number | string;
  church_id: number;
  service_id: number;
  service_name?: string | null;
  exception_date: string;
  type: ServiceExceptionType;
  replacement_event_id?: number | null;
  replacement_event_title?: string | null;
  override_start_time?: string | null;
  override_end_time?: string | null;
  suppress_reminders: boolean;
  reason?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type ServiceException = ApiResource<ServiceExceptionAttributes>;
export type ServiceExceptionResource = ServiceException;
export type ServiceExceptionsCollection = ApiCollection<ServiceExceptionAttributes>;

export interface ServiceExceptionFilters extends BaseFilters {
  service_id?: number;
  church_id?: number;
  from_date?: string;
  to_date?: string;
  type?: ServiceExceptionType;
}

export interface CreateServiceExceptionPayload {
  church_id: number;
  service_id?: number;
  service_ids?: number[];
  apply_to_all_day_services?: boolean;
  exception_date: string;
  type: ServiceExceptionType;
  replacement_event_id?: number | null;
  override_start_time?: string | null;
  override_end_time?: string | null;
  suppress_reminders?: boolean;
  reason?: string | null;
  notes?: string | null;
}

export interface UpdateServiceExceptionPayload extends Partial<CreateServiceExceptionPayload> {
  id: string | number;
}

export interface ServiceAttributes {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
  church?: {
    data: Pick<ChurchAttributes, "name" | "address" | "email">;
  };
  upcoming_exceptions?: Array<ServiceExceptionAttributes | ServiceException>;
  exceptions?: Array<ServiceExceptionAttributes | ServiceException>;
  created_at: string;
  updated_at: string;
}

export type ServiceResource = ApiResource<ServiceAttributes>;
export type ServicesCollection = ApiCollection<ServiceAttributes>;

export interface Filters extends BaseFilters {
  church_id?: number;
  day?: number;
}

export interface CreateData {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
