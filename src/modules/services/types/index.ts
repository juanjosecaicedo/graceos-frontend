import { ChurchAttributes } from "@/modules/churches/types";
import { EventTargetAudience } from "@/modules/events/types";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";
import { NotificationRecipients } from "@/types/notifications";
import {
  ServiceException,
  ServiceExceptionAttributes,
} from "./service-exceptions";

export * from "./service-exceptions";

export type ServiceTargetAudience = EventTargetAudience;

export const SERVICE_TARGET_AUDIENCES: ServiceTargetAudience[] = [
  "general",
  "youth",
  "kids",
  "men",
  "women",
  "couples",
  "seniors",
];

export interface ServiceAttributes {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
  target_audience?: ServiceTargetAudience | null;
  notification_recipients?: NotificationRecipients | null;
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
  target_audience?: string;
}

export interface CreateData {
  name: string;
  start_time: string;
  end_time: string;
  day: number;
  church_id: number;
  description?: string;
  expected_attendees?: number;
  target_audience?: ServiceTargetAudience;
  notification_recipients?: NotificationRecipients;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
