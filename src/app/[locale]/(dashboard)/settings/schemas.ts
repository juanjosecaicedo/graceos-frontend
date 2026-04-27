import { z } from "zod"

export const getChurchSettingsSchema = (t: (key: string) => string) => z.object({
  'app_name': z.string().min(1, t("settings.validation.church_name_required")),
  'app_address': z.string().optional(),
  'app_phone': z.string().optional(),
  'app_logo': z.string().optional(),
  'app_banner': z.string().optional(),
  'app_email': z.string().email(t("settings.validation.invalid_email")).optional().or(z.literal("")),
  'app_website': z.string().url(t("settings.validation.invalid_url")).optional().or(z.literal("")),
  'system_timezone': z.string(),
  'system_language': z.string(),
  'media_gallery_folder': z.number().min(1, t("settings.validation.media_folder_required")),
  'app_primary_color': z.string().regex(/^#[0-9a-fA-F]{6}$/, t("settings.validation.invalid_color")).optional(),
})

export const servicesSchema = (t: any) => z.object({
  'services_sunday_time': z.string(),
  'services_midweek_time': z.string(),
  'services_prayer_time': z.string(),
})

export const membershipSchema = (t: any) => z.object({
  'membership_auto_approve': z.boolean(),
  'membership_require_baptism': z.boolean(),
  'membership_min_age': z.number().min(0, t("settings.validation.min_age")).max(100, t("settings.validation.max_age")),
})

export const getFinanceSchema = (t: (key: string) => string) => z.object({
  'finance_currency': z.string(),
  'finance_tithe_percentage': z.number().min(0).max(100, t("settings.validation.tithe_range")),
  'finance_enable_online_donations': z.boolean(),
  'finance_billing_software': z.string(),
  'finance_dataico_config': z.object({
    account_id: z.string().optional(),
    auth_token: z.string().optional(),
    user_email: z.string().email(t("settings.validation.invalid_email")).optional().or(z.literal("")),
  }).optional(),
  finance_siigo_config: z.object({
    username: z.string().optional(),
    access_key: z.string().optional(),
    invoice_document_id: z.number().optional(),
    purchase_document_id: z.number().optional(),
    seller_id: z.number().optional(),
    payment_id: z.number().optional(),
    tax_id: z.number().optional(),
    product_code: z.string().optional(),
    cost_center_id: z.number().optional(),
    purchase_payment_id: z.number().optional(),
    purchase_seller_id: z.number().optional(),
    purchase_tax_id: z.number().optional(),
    purchase_product_code: z.string().optional(),
  }).optional(),
}).superRefine((data, ctx) => {
  if (data.finance_billing_software === 'dataico') {
    if (!data.finance_dataico_config?.account_id || data.finance_dataico_config.account_id.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("settings.validation.dataico_account_required"),
        path: ["finance_dataico_config", "account_id"],
      })
    }
    if (!data.finance_dataico_config?.auth_token || data.finance_dataico_config.auth_token.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("settings.validation.dataico_token_required"),
        path: ["finance_dataico_config", "auth_token"],
      })
    }
    if (!data.finance_dataico_config?.user_email || data.finance_dataico_config.user_email.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("settings.validation.dataico_email_required"),
        path: ["finance_dataico_config", "user_email"],
      })
    }
  }
  if (data.finance_billing_software === 'siigo') {
    if (!data.finance_siigo_config?.username || data.finance_siigo_config.username.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("settings.validation.siigo_username_required"),
        path: ["finance_siigo_config", "username"],
      })
    }
    if (!data.finance_siigo_config?.access_key || data.finance_siigo_config.access_key.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("settings.validation.siigo_key_required"),
        path: ["finance_siigo_config", "access_key"],
      })
    }
  }
})

export type ChurchSettingsFormData = z.infer<ReturnType<typeof getChurchSettingsSchema>>
export type ServicesFormData = z.infer<ReturnType<typeof servicesSchema>>
export type MembershipFormData = z.infer<ReturnType<typeof membershipSchema>>
export type FinanceFormData = z.infer<ReturnType<typeof getFinanceSchema>>

export type SiigoMetadata = {
  documentTypes: any[]
  users: any[]
  taxes: any[]
  paymentTypes: any[]
  items: any[]
  costCenters: any[]
}

export type NotificationSettings = {
  notifications_email_enabled: boolean
  notifications_sms_enabled: boolean
  notifications_whatsapp_enabled: boolean
}

export type SecuritySettings = {
  twoFactorAuth: boolean
  sessionTimeout: number
  passwordExpiry: number
  loginAttempts: number
  auditLog: boolean
}
