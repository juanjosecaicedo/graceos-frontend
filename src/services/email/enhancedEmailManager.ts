import {EmailLog, EmailLogger, EmailStats} from "@/services/email/emailLogger";
import {EmailPreferencesManager} from "@/services/email/emailPreferences";

export class EnhancedEmailManager {
  private emailLogger = EmailLogger.getInstance();
  private preferencesManager = EmailPreferencesManager.getInstance();

  /**
   * Enviar email con logging y verificación de preferencias
   */
  async sendEmailWithPreferences(
    userId: string,
    emailType: EmailLog['type'],
    emailOptions: any,
    metadata?: Record<string, any>
  ): Promise<{ success: boolean; messageId?: string; error?: string; skipped?: boolean }> {
    try {
      // Verificar preferencias del usuario
      const canSend = await this.preferencesManager.canSendEmailType(userId, emailType);

      if (!canSend) {
        this.emailLogger.log({
          type: emailType,
          status: 'failed',
          recipient: emailOptions.to,
          subject: emailOptions.subject,
          error: 'Usuario desuscrito o tipo de email no permitido',
          retryCount: 0,
          metadata: { ...metadata, userId, reason: 'preferences' }
        });

        return {
          success: false,
          error: 'Usuario desuscrito o tipo de email no permitido',
          skipped: true
        };
      }

      // Agregar enlace de desuscripción al email
      const preferences = await this.preferencesManager.getPreferences(userId, emailOptions.to);
      const unsubscribeUrl = this.preferencesManager.getUnsubscribeUrl(userId);

      // Modificar HTML para incluir enlace de desuscripción
      if (emailOptions.html) {
        emailOptions.html += `
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280;">
            <p>Si no deseas recibir más emails de este tipo, puedes <a href="${unsubscribeUrl}" style="color: #6b7280;">desuscribirte aquí</a>.</p>
          </div>
        `;
      }

      // Enviar email usando el EmailManager original
      const { emailManager } = await import('@/services/emailManager');
      const result = await emailManager.sendEmail(emailOptions);

      // Registrar en el log
      this.emailLogger.log({
        type: emailType,
        status: result.success ? 'sent' : 'failed',
        recipient: emailOptions.to,
        subject: emailOptions.subject,
        messageId: result.messageId,
        error: result.error,
        retryCount: 0,
        metadata: { ...metadata, userId }
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

      this.emailLogger.log({
        type: emailType,
        status: 'failed',
        recipient: emailOptions.to,
        subject: emailOptions.subject,
        error: errorMessage,
        retryCount: 0,
        metadata: { ...metadata, userId }
      });

      return { success: false, error: errorMessage };
    }
  }

  /**
   * Enviar email de bienvenida con preferencias
   */
  async sendWelcomeEmailWithPreferences(
    userId: string,
    memberEmail: string,
    memberName: string
  ) {
    return this.sendEmailWithPreferences(
      userId,
      'welcome',
      {
        to: memberEmail,
        subject: `¡Bienvenido/a ${memberName}!`,
        // El contenido se genera en el EmailManager original
      },
      { memberName }
    );
  }

  /**
   * Obtener logs con filtros
   */
  getLogs(filters?: any): EmailLog[] {
    return this.emailLogger.getLogs(filters);
  }

  /**
   * Obtener estadísticas
   */
  getEmailStats(): EmailStats {
    return this.emailLogger.getStats();
  }

  /**
   * Obtener estadísticas de preferencias
   */
  getPreferencesStats() {
    return this.preferencesManager.getPreferencesStats();
  }
}