import { z } from "zod"

export const FINANCE_SETTINGS_KEYS = [
  'finance_currency', 'finance_tithe_percentage', 'finance_enable_online_donations',
  'finance_billing_software', 'finance_dataico_config', 'finance_siigo_config',
]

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

export type FinanceFormData = z.infer<ReturnType<typeof getFinanceSchema>>

export const FINANCE_DEFAULT_VALUES: FinanceFormData = {
  finance_currency: 'COP',
  finance_tithe_percentage: 10,
  finance_enable_online_donations: false,
  finance_billing_software: 'dataico',
  finance_dataico_config: { account_id: '', auth_token: '', user_email: '' },
  finance_siigo_config: {
    username: '',
    access_key: '',
    invoice_document_id: 24446,
    purchase_document_id: 24446,
    seller_id: 629,
    payment_id: 567,
    tax_id: 1234,
    product_code: 'SERV001',
    cost_center_id: undefined,
    purchase_payment_id: 567,
    purchase_seller_id: 629,
    purchase_tax_id: 1234,
    purchase_product_code: 'SERV001',
  },
}
