import type { ApiLinks, ApiMeta } from "@/types/Api";

export interface ChurchMetas {
  currency?: string;
  website_url?: string;
  phone?: string;
  cost_center?: string;
  income_document?: string;
  enable_birthday_messages?: string;
  enable_service_reminders?: string;
  enable_public_registration_members?: string;
  enable_welcome_message_new_members?: string;
  enable_event_notifications?: string;
  birthday_mail_template?: string;
  service_reminders_mail_template?: string;
  welcome_new_members_mail_template?: string;
  new_event_mail_template?: string;
  update_event_mail_template?: string;
  cancelled_event_mail_template?: string;
  reminder_event_mail_template?: string;
  enable_news_notifications?: string;
  news_mail_template?: string;
  [key: string]: string | undefined;
}

export interface ChurchMetasResponse {
  metas: ChurchMetas;
}

export interface ChurchFromFieldAttributes {
  name: string;
  type: string;
  city: string;
  address: string;
  state: string;
  email: string | null;
  latitude: string | null;
  longitude: string | null;
  color: string | null;
  district_id?: number;
  created_at: string;
}

export interface ChurchFromFieldResource {
  id: string;
  type: string;
  attributes: ChurchFromFieldAttributes;
}

export interface ChurchesFromField {
  data: ChurchFromFieldResource[];
}

export interface ChurchesFromFieldPaginated {
  data: ChurchFromFieldResource[];
  links: ApiLinks;
  meta: ApiMeta;
}
