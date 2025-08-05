import {emailManager, SMTPConfig} from "@/services/emailManager";
import {configManager} from "@/services/configManager";
import {ChurchConfigUtils} from "@/services/churchConfigUtils";

export class ChurchEmailUtils extends ChurchConfigUtils {

  /**
   * Obtener configuración SMTP completa
   */
  static async getSMTPSettings(): Promise<SMTPConfig> {
    const settings = await configManager.getMultiple([
      'smtp_host',
      'smtp_port',
      'smtp_secure',
      'smtp_user',
      'smtp_password',
      'smtp_from_email',
      'smtp_from_name'
    ]);

    return {
      host: settings['smtp_host'] || '',
      port: settings['smtp_port'] || 587,
      secure: settings['smtp_secure'] ?? false,
      auth: {
        user: settings['smtp_user'] || '',
        pass: settings['smtp_password'] || ''
      },
      from: settings['smtp_from_email'] || '',
      fromName: settings['smtp_from_name'] || 'Mi Iglesia'
    };
  }

  /**
   * Validar configuración completa incluyendo SMTP
   */
  static async validateCompleteSetup(): Promise<{
    isComplete: boolean;
    missingFields: string[];
    warnings: string[];
    emailConfig: {
      isValid: boolean;
      canSendEmails: boolean;
    };
  }> {
    const baseValidation = await super.validateChurchSetup();
    const emailValidation = await emailManager.validateSMTPConfig();
    const canSendEmails = await super.canSendEmailNotifications();

    return {
      ...baseValidation,
      missingFields: [
        ...baseValidation.missingFields,
        ...emailValidation.missingFields.map(field => `SMTP: ${field}`)
      ],
      warnings: [
        ...baseValidation.warnings,
        ...emailValidation.warnings,
        ...(canSendEmails && !emailValidation.isValid ? ['Email habilitado pero SMTP mal configurado'] : [])
      ],
      emailConfig: {
        isValid: emailValidation.isValid,
        canSendEmails: canSendEmails && emailValidation.isValid
      }
    };
  }

  /**
   * Probar conexión SMTP
   */
  static async testSMTPConnection(): Promise<{
    success: boolean;
    error?: string;
    configStatus: string;
  }> {
    const canSendEmails = await super.canSendEmailNotifications();

    if (!canSendEmails) {
      return {
        success: false,
        error: 'Notificaciones por email deshabilitadas',
        configStatus: 'disabled'
      };
    }

    const validation = await emailManager.validateSMTPConfig();
    if (!validation.isValid) {
      return {
        success: false,
        error: `Configuración SMTP incompleta: ${validation.missingFields.join(', ')}`,
        configStatus: 'incomplete'
      };
    }

    const connectionTest = await emailManager.verifyConnection();
    return {
      success: connectionTest.success,
      error: connectionTest.error,
      configStatus: connectionTest.success ? 'connected' : 'error'
    };
  }
}