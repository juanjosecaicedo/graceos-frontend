export const NOTIFICATIONS_SETTINGS_KEYS = [
  'notifications_email_enabled', 'notifications_sms_enabled', 'notifications_whatsapp_enabled',
]

export const SECURITY_SETTINGS_KEYS = [
  'security_two_factor_auth', 'security_session_timeout', 'security_password_expiry',
  'security_login_attempts', 'security_audit_log', 'security_audit_log_purge_enabled',
  'security_audit_log_retention_days'
]

export interface SiigoDocumentType {
  id: string | number
  name: string
  type: string
}

export interface SiigoUser {
  id: string | number
  first_name: string
  last_name: string
}

export interface SiigoTax {
  id: string | number
  name: string
  percentage: number
}

export interface SiigoPaymentType {
  id: string | number
  name: string
}

export interface SiigoItem {
  code: string
  name: string
}

export interface SiigoCostCenter {
  id: string | number
  name: string
}

export type SiigoMetadata = {
  documentTypes: SiigoDocumentType[]
  users: SiigoUser[]
  taxes: SiigoTax[]
  paymentTypes: SiigoPaymentType[]
  items: SiigoItem[]
  costCenters: SiigoCostCenter[]
}

export const EMPTY_SIIGO_METADATA: SiigoMetadata = {
  documentTypes: [],
  users: [],
  taxes: [],
  paymentTypes: [],
  items: [],
  costCenters: [],
}

export type NotificationSettings = {
  notifications_email_enabled: boolean
  notifications_sms_enabled: boolean
  notifications_whatsapp_enabled: boolean
}

export const NOTIFICATIONS_DEFAULT_VALUES: NotificationSettings = {
  notifications_email_enabled: true,
  notifications_sms_enabled: false,
  notifications_whatsapp_enabled: false,
}

export type SecuritySettings = {
  twoFactorAuth: boolean
  sessionTimeout: number
  passwordExpiry: number
  loginAttempts: number
  auditLog: boolean
  auditLogPurgeEnabled: boolean
  auditLogRetentionDays: number
}

export const SECURITY_DEFAULT_VALUES: SecuritySettings = {
  twoFactorAuth: false,
  sessionTimeout: 30,
  passwordExpiry: 90,
  loginAttempts: 5,
  auditLog: true,
  auditLogPurgeEnabled: false,
  auditLogRetentionDays: 30,
}

export type RawSecuritySettings = {
  security_two_factor_auth?: boolean
  security_session_timeout?: number
  security_password_expiry?: number
  security_login_attempts?: number
  security_audit_log?: boolean
  security_audit_log_purge_enabled?: boolean
  security_audit_log_retention_days?: number
}
