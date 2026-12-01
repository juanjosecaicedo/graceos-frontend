import { z } from "zod";

const optionalUrl = (message: string) =>
  z.url({ message }).optional().or(z.literal(""));

export const getGeneralFinancialSchema = (t: (key: string) => string) =>
  z.object({
    website_url: optionalUrl(t("churches.validation.website_url_invalid")),
    facebook_url: optionalUrl(t("churches.validation.facebook_url_invalid")),
    instagram_url: optionalUrl(t("churches.validation.instagram_url_invalid")),
    tiktok_url: optionalUrl(t("churches.validation.tiktok_url_invalid")),
    youtube_url: optionalUrl(t("churches.validation.youtube_url_invalid")),
    phone: z.string().optional(),
    currency: z
      .string()
      .trim()
      .min(1, { message: t("churches.validation.currency_required") })
      .max(10),
    cost_center: z.string().optional(),
    income_document: z.string().optional(),
    enable_external_events_visibility: z.boolean().optional(),
  });

export const messagingSettingsSchema = z.object({
  enable_birthday_messages: z.boolean().optional(),
  enable_service_reminders: z.boolean().optional(),
  enable_public_registration_members: z.boolean().optional(),
  enable_welcome_message_new_members: z.boolean().optional(),
  enable_event_notifications: z.boolean().optional(),
  enable_news_notifications: z.boolean().optional(),
});

export const emailTemplatesSchema = z.object({
  birthday_mail_template: z.string().optional(),
  service_reminders_mail_template: z.string().optional(),
  welcome_new_members_mail_template: z.string().optional(),
  new_event_mail_template: z.string().optional(),
  update_event_mail_template: z.string().optional(),
  cancelled_event_mail_template: z.string().optional(),
  reminder_event_mail_template: z.string().optional(),
  news_mail_template: z.string().optional(),
});

export const getChurchConfigSchema = (t: (key: string) => string) =>
  z.object({
    general: getGeneralFinancialSchema(t),
    messaging: messagingSettingsSchema,
    emails: emailTemplatesSchema,
  });

export const generalFinancialSchema = getGeneralFinancialSchema((k) => k);
export const churchConfigSchema = getChurchConfigSchema((k) => k);

export type GeneralFinancialFormValues = z.infer<typeof generalFinancialSchema>;
export type MessagingSettingsFormValues = z.infer<typeof messagingSettingsSchema>;
export type EmailTemplatesFormValues = z.infer<typeof emailTemplatesSchema>;
export type ChurchConfigFormValues = z.infer<typeof churchConfigSchema>;
