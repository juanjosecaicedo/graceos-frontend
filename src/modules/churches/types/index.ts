/**
 * Additional types for Churches module
 *
 * Export any custom types, interfaces, or type utilities here
 */

export interface Church {
  id: number
  parentChurchId: number | null,
  parentChurch: ParentChurch | null
  name: string
  type: string
  address: string
  city: string
  state: string
  phone: string
  email: string
  foundationDate: string
  status: string
  responsibleId: number
  responsible: string
  assistantId: number
  assistant: string
  notes: string
  meta: Meta,
  createdAt: string
  updatedAt: string
}

export interface ParentChurch {
  name: string
  color: string
  type: string
}

/**
 * Configuraciones Generales y Financieras ⚙️
 */
export interface GeneralAndFinancialSettings {
  /** Enlace o URL al sitio web principal de la iglesia. */
  church_website_url?: MetaValue;
  /** URL o enlace a las plataformas de donación online. */
  online_donation_link?: MetaValue;
  /** Prefijo a usar para los IDs de miembros (ej: "MEM-"). */
  member_id_prefix?: MetaValue;
}

/**
 * Ajustes de Funcionalidad y Mensajería (On/Off) 🚦
 */
export interface MessagingSettings {
  /** Habilitar/Deshabilitar el envío automático de recibos de donación. */
  enable_donation_receipt_sending?: MetaValue;
  /** Habilitar/Deshabilitar el envío automático de mensajes de feliz cumpleaños. */
  enable_sending_happy_birthday_messages?: MetaValue;
  /** Habilitar/Deshabilitar el envío automático de recordatorios de servicio. */
  enable_sending_service_reminder_messages?: MetaValue;
  /** Habilitar/Deshabilitar el registro público de nuevos miembros. */
  enable_public_registration?: MetaValue;
  /** Habilitar/Deshabilitar notificaciones por SMS (si aplica). */
  enable_sms_notifications?: MetaValue;
}


/**
 * Tipos de Plantillas de Correo Electrónico 📧
 */
export interface EmailTemplates {
  /** Plantilla para desear un feliz cumpleaños. */
  birthday_email_template?: MetaValue;
  /** Plantilla para recordar a los miembros sobre los servicios/reuniones. */
  service_reminder_email_template?: MetaValue;
  /** Plantilla de bienvenida para nuevos miembros. */
  church_welcome_email_template?: MetaValue;
  /** Plantilla para la recuperación de contraseñas. */
  password_recovery_template?: MetaValue;
  /** Plantilla para invitaciones a eventos. */
  event_invitation_email_template?: MetaValue;
  /** Plantilla para notificaciones generales. */
  general_notification_email_template?: MetaValue;
  /** Plantilla para el boletín informativo (newsletter). */
  newsletter_email_template?: MetaValue;
  /** Plantilla para el recibo de donaciones. */
  donation_receipt_email_template?: MetaValue;
}

export interface GeneralAndFinancialSettings {
  /** Enlace o URL al sitio web principal de la iglesia. */
  church_website_url?: MetaValue;
  /** Moneda predeterminada para el registro de donaciones (ej: "USD", "COP"). */
  default_currency?: MetaValue;
  /** URL o enlace a las plataformas de donación online. */
  online_donation_link?: MetaValue;
}

export interface ChurchConfigKeys extends EmailTemplates, MessagingSettings, GeneralAndFinancialSettings {
}

export interface Meta extends ChurchConfigKeys {
  [key: string]: MetaValue | undefined;
}

export interface MetaValue {
  value: string
  visible: number
}

export interface Statistics {
  activeCells: number
  activeChurches: number
  inDevelopment: number
  totalCells: number
  totalChurches: number
  totalMembers: number
}