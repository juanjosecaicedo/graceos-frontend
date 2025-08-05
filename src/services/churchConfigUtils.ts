import { configManager } from '@/services/configManager';

export interface ServiceSchedule {
  sunday: string;
  midweek: string;
  prayer: string;
}

export interface ChurchContact {
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
}

export interface MembershipSettings {
  autoApprove: boolean;
  requireBaptism: boolean;
  minAge: number;
}

export interface FinanceSettings {
  currency: string;
  tithePercentage: number;
  enableOnlineDonations: boolean;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
}

/**
 * Utilidades específicas para configuración de iglesia
 */
export class ChurchConfigUtils {

  /**
   * Obtener horarios de servicios formateados
   */
  static async getServiceSchedule(): Promise<ServiceSchedule> {
    const [sundayTime, midweekTime, prayerTime] = await Promise.all([
      configManager.getString('services_sunday_time'),
      configManager.getString('services_midweek_time'),
      configManager.getString('services_prayer_time')
    ]);

    return {
      sunday: `Domingo ${sundayTime || '10:00'}`,
      midweek: `Miércoles ${midweekTime || '19:00'}`,
      prayer: `Oración matutina ${prayerTime || '06:00'}`
    };
  }

  /**
   * Obtener información de contacto de la iglesia
   */
  static async getChurchContact(): Promise<ChurchContact> {
    const contact = await configManager.getMultiple([
      'church_name',
      'church_address',
      'church_phone',
      'church_email',
      'church_website'
    ]);

    return {
      name: contact['church_name'] || 'Mi Iglesia',
      address: contact['church_address'] || '',
      phone: contact['church_phone'] || '',
      email: contact['church_email'] || '',
      website: contact['church_website'] || ''
    };
  }

  /**
   * Verificar si un miembro puede ser aprobado automáticamente
   */
  static async canAutoApproveMember(age: number): Promise<boolean> {
    const [autoApprove, minAge] = await Promise.all([
      configManager.getBoolean('membership_auto_approve'),
      configManager.getNumber('membership_min_age')
    ]);

    return (autoApprove ?? false) && age >= (minAge ?? 12);
  }

  /**
   * Obtener configuraciones de membresía
   */
  static async getMembershipSettings(): Promise<MembershipSettings> {
    const settings = await configManager.getMultiple([
      'membership_auto_approve',
      'membership_require_baptism',
      'membership_min_age'
    ]);

    return {
      autoApprove: settings['membership_auto_approve'] ?? false,
      requireBaptism: settings['membership_require_baptism'] ?? true,
      minAge: settings['membership_min_age'] ?? 12
    };
  }

  /**
   * Obtener configuración de finanzas
   */
  static async getFinanceSettings(): Promise<FinanceSettings> {
    const settings = await configManager.getMultiple([
      'finance_currency',
      'finance_tithe_percentage',
      'finance_enable_online_donations'
    ]);

    return {
      currency: settings['finance_currency'] || 'COP',
      tithePercentage: settings['finance_tithe_percentage'] ?? 10,
      enableOnlineDonations: settings['finance_enable_online_donations'] ?? false
    };
  }

  /**
   * Formatear cantidad de dinero según la configuración
   */
  static async formatCurrency(amount: number): Promise<string> {
    const currency = await configManager.getString('finance.currency');

    const formatOptions: Intl.NumberFormatOptions = {
      style: 'currency',
      currency: currency || 'COP'
    };

    // Configurar formato específico según la moneda
    if (currency === 'COP') {
      return new Intl.NumberFormat('es-CO', formatOptions).format(amount);
    } else if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', formatOptions).format(amount);
    } else {
      return new Intl.NumberFormat('es-ES', formatOptions).format(amount);
    }
  }

  /**
   * Calcular el diezmo sugerido
   */
  static async calculateTithe(income: number): Promise<number> {
    const tithePercentage = await configManager.getNumber('finance.tithe_percentage');
    return (income * (tithePercentage || 10)) / 100;
  }

  /**
   * Obtener configuraciones de notificaciones
   */
  static async getNotificationSettings(): Promise<NotificationSettings> {
    const settings = await configManager.getMultiple([
      'notifications_email_enabled',
      'notifications_sms_enabled',
      'notifications_whatsapp_enabled'
    ]);

    return {
      emailEnabled: settings['notifications_email_enabled'] ?? true,
      smsEnabled: settings['notifications_sms_enabled'] ?? false,
      whatsappEnabled: settings['notifications_whatsapp_enabled'] ?? false
    };
  }

  /**
   * Verificar si se pueden enviar notificaciones por email
   */
  static async canSendEmailNotifications(): Promise<boolean> {
    return await configManager.getBoolean('notifications_email_enabled') ?? true;
  }

  /**
   * Verificar si se pueden enviar notificaciones por SMS
   */
  static async canSendSMSNotifications(): Promise<boolean> {
    return await configManager.getBoolean('notifications_sms_enabled') ?? false;
  }

  /**
   * Verificar si se pueden enviar notificaciones por WhatsApp
   */
  static async canSendWhatsAppNotifications(): Promise<boolean> {
    return await configManager.getBoolean('notifications_whatsapp_enabled') ?? false;
  }

  /**
   * Obtener la zona horaria configurada
   */
  static async getTimezone(): Promise<string> {
    return await configManager.getString('system_timezone') || 'America/Bogota';
  }

  /**
   * Obtener el idioma configurado
   */
  static async getLanguage(): Promise<string> {
    return await configManager.getString('system_language') || 'es';
  }

  /**
   * Obtener el formato de fecha configurado
   */
  static async getDateFormat(): Promise<string> {
    return await configManager.getString('system_date_format') || 'yyy/MM/dd';
  }

  /**
   * Formatear fecha según la configuración del sistema
   */
  static async formatDate(date: Date): Promise<string> {
    const [timezone, language, dateFormat] = await Promise.all([
      ChurchConfigUtils.getTimezone(),
      ChurchConfigUtils.getLanguage(),
      ChurchConfigUtils.getDateFormat()
    ]);

    // Crear fecha en la zona horaria configurada
    const zonedDate = new Date(date.toLocaleString("en-US", { timeZone: timezone }));

    // Configurar opciones de formato
    const formatOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: timezone
    };

    // Formatear según el idioma configurado
    const locale = language === 'es' ? 'es-ES' : 'en-US';
    return zonedDate.toLocaleDateString(locale, formatOptions);
  }

  /**
   * Obtener el tamaño máximo de archivo permitido
   */
  static async getMaxUploadSize(): Promise<number> {
    return await configManager.getNumber('system_max_upload_size') || 5242880; // 5MB por defecto
  }

  /**
   * Convertir bytes a formato legible
   */
  static async getMaxUploadSizeFormatted(): Promise<string> {
    const bytes = await ChurchConfigUtils.getMaxUploadSize();
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Validar si un archivo puede ser subido
   */
  static async canUploadFile(fileSize: number): Promise<boolean> {
    const maxSize = await ChurchConfigUtils.getMaxUploadSize();
    return fileSize <= maxSize;
  }

  /**
   * Obtener configuración completa para mostrar en dashboard
   */
  static async getDashboardConfig() {
    const [church, services, membership, finance, notifications] = await Promise.all([
      ChurchConfigUtils.getChurchContact(),
      ChurchConfigUtils.getServiceSchedule(),
      ChurchConfigUtils.getMembershipSettings(),
      ChurchConfigUtils.getFinanceSettings(),
      ChurchConfigUtils.getNotificationSettings()
    ]);

    return {
      church,
      services,
      membership,
      finance,
      notifications
    };
  }

  /**
   * Validar configuración completa de la iglesia
   */
  static async validateChurchSetup(): Promise<{
    isComplete: boolean;
    missingFields: string[];
    warnings: string[];
  }> {
    const config = await ChurchConfigUtils.getDashboardConfig();
    const missingFields: string[] = [];
    const warnings: string[] = [];

    // Validar información básica
    if (!config.church.name || config.church.name === 'Mi Iglesia') {
      missingFields.push('Nombre de la iglesia');
    }
    if (!config.church.email) {
      missingFields.push('Email de contacto');
    }
    if (!config.church.address) {
      warnings.push('Dirección de la iglesia no configurada');
    }
    if (!config.church.phone) {
      warnings.push('Teléfono de contacto no configurado');
    }

    // Validar configuraciones críticas
    if (!config.notifications.emailEnabled && !config.notifications.smsEnabled && !config.notifications.whatsappEnabled) {
      warnings.push('Ningún método de notificación habilitado');
    }

    return {
      isComplete: missingFields.length === 0,
      missingFields,
      warnings
    };
  }

  /**
   * Resetear configuraciones a valores por defecto
   */
  static async resetToDefaults(): Promise<boolean> {
    try {
      await configManager.clearCache();
      await configManager.initializeDefaults();
      return true;
    } catch (error) {
      console.error('Error resetting to defaults:', error);
      return false;
    }
  }
}