import { z } from "zod";

// Zod schemas for Church Configuration steps

export const generalFinancialSchema = z.object({
  church_website_url: z
    .string()
    .url({ message: "Debe ser una URL válida" })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  default_currency: z
    .string()
    .trim()
    .min(1, { message: "La moneda es requerida" })
    .max(10),
  online_donation_link: z
    .string()
    .url({ message: "Debe ser una URL válida" })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  member_id_prefix: z
    .string()
    .trim()
    .max(15, { message: "Máximo 15 caracteres" })
    .optional(),
  siigo_cost_center_id: z.string().optional(),
  siigo_voucher_document_id: z.string().optional(),
});

export const messagingSettingsSchema = z.object({
  enable_donation_receipt_sending: z.boolean().optional(),
  enable_sending_happy_birthday_messages: z.boolean().optional(),
  enable_sending_service_reminder_messages: z.boolean().optional(),
  enable_public_registration: z.boolean().optional(),
  enable_welcome_message_sending: z.boolean().optional(),
});

export const emailTemplatesSchema = z.object({
  birthday_email_template: z.string().optional(),
  service_reminder_email_template: z.string().optional(),
  church_welcome_email_template: z.string().optional(),
  password_recovery_template: z.string().optional(),
  event_invitation_email_template: z.string().optional(),
  general_notification_email_template: z.string().optional(),
  newsletter_email_template: z.string().optional(),
  donation_receipt_email_template: z.string().optional(),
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


