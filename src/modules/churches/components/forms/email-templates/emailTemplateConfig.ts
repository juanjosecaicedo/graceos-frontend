import {
  Cake, UserPlus, CalendarClock, CalendarPlus, Calendar, CalendarX,
  BellRing, Newspaper, Users, Church, CalendarDays, Megaphone,
  type LucideIcon,
} from "lucide-react";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";

export type Template = {
  id: string | number;
  name?: string;
  title?: string;
  key: string;
};

export const labelFor = (tpl: Template) => tpl.name || tpl.title || String(tpl.id);

export interface TemplateFieldConfig {
  name: keyof ChurchConfigFormValues["emails"];
  acceptKey: string;
  labelKey: string;
  descKey: string;
  icon: LucideIcon;
}

export interface CategoryGroup {
  titleKey: string;
  descKey: string;
  icon: LucideIcon;
  fields: TemplateFieldConfig[];
}

export const TEMPLATE_CATEGORIES: CategoryGroup[] = [
  {
    titleKey: "churches.config.email_categories.community_title",
    descKey: "churches.config.email_categories.community_desc",
    icon: Users,
    fields: [
      { name: "birthday_mail_template", acceptKey: "birthday", labelKey: "churches.config.email_fields.birthday_label", descKey: "churches.config.email_fields.birthday_desc", icon: Cake },
      { name: "welcome_new_members_mail_template", acceptKey: "welcome", labelKey: "churches.config.email_fields.welcome_label", descKey: "churches.config.email_fields.welcome_desc", icon: UserPlus },
    ],
  },
  {
    titleKey: "churches.config.email_categories.services_title",
    descKey: "churches.config.email_categories.services_desc",
    icon: Church,
    fields: [
      { name: "service_reminders_mail_template", acceptKey: "service_reminder", labelKey: "churches.config.email_fields.service_reminder_label", descKey: "churches.config.email_fields.service_reminder_desc", icon: CalendarClock },
    ],
  },
  {
    titleKey: "churches.config.email_categories.events_title",
    descKey: "churches.config.email_categories.events_desc",
    icon: CalendarDays,
    fields: [
      { name: "new_event_mail_template", acceptKey: "event_invitation", labelKey: "churches.config.email_fields.event_invitation_label", descKey: "churches.config.email_fields.event_invitation_desc", icon: CalendarPlus },
      { name: "update_event_mail_template", acceptKey: "event_update", labelKey: "churches.config.email_fields.event_update_label", descKey: "churches.config.email_fields.event_update_desc", icon: Calendar },
      { name: "cancelled_event_mail_template", acceptKey: "event_cancelled", labelKey: "churches.config.email_fields.event_cancelled_label", descKey: "churches.config.email_fields.event_cancelled_desc", icon: CalendarX },
      { name: "reminder_event_mail_template", acceptKey: "event_reminder", labelKey: "churches.config.email_fields.event_reminder_label", descKey: "churches.config.email_fields.event_reminder_desc", icon: BellRing },
    ],
  },
  {
    titleKey: "churches.config.email_categories.news_title",
    descKey: "churches.config.email_categories.news_desc",
    icon: Megaphone,
    fields: [
      { name: "news_mail_template", acceptKey: "news", labelKey: "churches.config.email_fields.news_label", descKey: "churches.config.email_fields.news_desc", icon: Newspaper },
    ],
  },
];
