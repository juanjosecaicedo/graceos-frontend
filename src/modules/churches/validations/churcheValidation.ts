import { z } from "zod";

export const generalFinancialSchema = z.object({
  website_url: z
    .url({
      message: "La URL del sitio web es inválida",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  facebook_url: z
    .url({
      message: "La URL de Facebook es inválida",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  instagram_url: z
    .url({
      message: "La URL de Instagram es inválida",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  tiktok_url: z
    .url({
      message: "La URL de TikTok es inválida",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  youtube_url: z
    .url({
      message: "La URL de YouTube es inválida",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  phone: z.string().optional(),
  currency: z
    .string()
    .trim()
    .min(1, { message: "La moneda es requerida" })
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

export const churchConfigSchema = z.object({
  general: generalFinancialSchema,
  messaging: messagingSettingsSchema,
  emails: emailTemplatesSchema,
});

export type GeneralFinancialFormValues = z.infer<typeof generalFinancialSchema>;
export type MessagingSettingsFormValues = z.infer<typeof messagingSettingsSchema>;
export type EmailTemplatesFormValues = z.infer<typeof emailTemplatesSchema>;
export type ChurchConfigFormValues = z.infer<typeof churchConfigSchema>;
