import { z } from "zod"

export const churchSettingsSchema = z.object({
  'app_name': z.string().min(1, "El nombre de la iglesia es requerido"),
  'app_address': z.string().optional(),
  'app_phone': z.string().optional(),
  'app_logo': z.string().optional(),
  'app_banner': z.string().optional(),
  'app_email': z.string().email("Email inválido").optional().or(z.literal("")),
  'app_website': z.string().url("URL inválida").optional().or(z.literal("")),
  'system_timezone': z.string(),
  'system_language': z.string(),
  'media_gallery_folder': z.number().min(1, "La carpeta de la galeria es requerida"),
  'app_primary_color': z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color inválido").optional(),
})

export const servicesSchema = z.object({
  'services_sunday_time': z.string(),
  'services_midweek_time': z.string(),
  'services_prayer_time': z.string(),
})

export const membershipSchema = z.object({
  'membership_auto_approve': z.boolean(),
  'membership_require_baptism': z.boolean(),
  'membership_min_age': z.number().min(0).max(100),
})

export const financeSchema = z.object({
  'finance_currency': z.string(),
  'finance_tithe_percentage': z.number().min(0).max(100, 'Porcentaje de diezmo debe estar entre 0 y 100'),
  'finance_enable_online_donations': z.boolean(),
  'finance_billing_software': z.string(),
  'finance_dataico_config': z.object({
    account_id: z.string().optional(),
    auth_token: z.string().optional(),
    user_email: z.string().email().optional().or(z.literal("")),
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
        message: "El Account ID es requerido para Dataico",
        path: ["finance_dataico_config", "account_id"],
      })
    }
    if (!data.finance_dataico_config?.auth_token || data.finance_dataico_config.auth_token.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Auth Token es requerido para Dataico",
        path: ["finance_dataico_config", "auth_token"],
      })
    }
    if (!data.finance_dataico_config?.user_email || data.finance_dataico_config.user_email.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Email es requerido para Dataico",
        path: ["finance_dataico_config", "user_email"],
      })
    }
  }
  if (data.finance_billing_software === 'siigo') {
    if (!data.finance_siigo_config?.username || data.finance_siigo_config.username.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Username es requerido para Siigo",
        path: ["finance_siigo_config", "username"],
      })
    }
    if (!data.finance_siigo_config?.access_key || data.finance_siigo_config.access_key.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El Access Key es requerido para Siigo",
        path: ["finance_siigo_config", "access_key"],
      })
    }
  }
})

export type ChurchSettingsFormData = z.infer<typeof churchSettingsSchema>
export type ServicesFormData = z.infer<typeof servicesSchema>
export type MembershipFormData = z.infer<typeof membershipSchema>
export type FinanceFormData = z.infer<typeof financeSchema>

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
