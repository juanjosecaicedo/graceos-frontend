import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer';
import {configManager} from '@/services/configManager';
import {ChurchConfigUtils} from '@/services/churchConfigUtils';

export interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
  fromName: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export interface EmailOptions {
  from?: string;
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: Mail.Attachment[];
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Gestor de emails usando Nodemailer con configuración dinámica
 */
export class EmailManager {
  private static instance: EmailManager;
  private transporter: nodemailer.Transporter | null = null;
  private smtpConfig: SMTPConfig | null = null;

  private constructor() {
  }

  /**
   * Obtener instancia singleton
   */
  static getInstance(): EmailManager {
    if (!EmailManager.instance) {
      EmailManager.instance = new EmailManager();
    }
    return EmailManager.instance;
  }

  /**
   * Obtener configuración SMTP desde el configManager
   */
  private async getSMTPConfig(): Promise<SMTPConfig> {
    const config = await configManager.getMultiple([
      'smtp_host',
      'smtp_port',
      'smtp_secure',
      'smtp_user',
      'smtp_password',
      'smtp_from_email',
      'smtp_from_name'
    ]);

    return {
      host: config['smtp_host'] || 'localhost',
      port: config['smtp_port'] || 587,
      secure: config['smtp_secure'] ?? false,
      auth: {
        user: config['smtp_user'] || '',
        pass: config['smtp_password'] || ''
      },
      from: config['smtp_from_email'] || '',
      fromName: config['smtp_from_name'] || 'Mi Iglesia'
    };
  }

  /**
   * Inicializar o actualizar el transporter con la configuración actual
   */
  private async initializeTransporter(): Promise<void> {
    const newConfig = await this.getSMTPConfig();

    // Solo recrear el transporter si la configuración cambió
    if (!this.smtpConfig || JSON.stringify(this.smtpConfig) !== JSON.stringify(newConfig)) {
      this.smtpConfig = newConfig;
      this.transporter = nodemailer.createTransport({
        host: newConfig.host,
        port: newConfig.port,
        secure: newConfig.secure,
        auth: {
          user: newConfig.auth.user,
          pass: newConfig.auth.pass
        },
        // Configuraciones adicionales para mejor compatibilidad
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        rateDelta: 20000,
        rateLimit: 5
      });
    }
  }

  /**
   * Verificar la configuración SMTP
   */
  async verifyConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      // Verificar si las notificaciones por email están habilitadas
      const emailEnabled = await ChurchConfigUtils.canSendEmailNotifications();
      if (!emailEnabled) {
        return {success: false, error: 'Las notificaciones por email están deshabilitadas'};
      }

      await this.initializeTransporter();

      if (!this.transporter) {
        return {success: false, error: 'No se pudo crear el transporter'};
      }

      const verified = await this.transporter.verify();
      return {success: verified};
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      };
    }
  }

  /**
   * Validar configuración SMTP
   */
  async validateSMTPConfig(): Promise<{
    isValid: boolean;
    missingFields: string[];
    warnings: string[];
  }> {
    const config = await this.getSMTPConfig();
    const missingFields: string[] = [];
    const warnings: string[] = [];

    // Campos obligatorios
    if (!config.host) missingFields.push('Servidor SMTP (host)');
    if (!config.auth.user) missingFields.push('Usuario SMTP');
    if (!config.auth.pass) missingFields.push('Contraseña SMTP');
    if (!config.from) missingFields.push('Email remitente');

    // Advertencias
    if (config.port === 25) {
      warnings.push('Puerto 25 puede tener restricciones en algunos proveedores');
    }
    if (!config.secure && config.port === 587) {
      warnings.push('Se recomienda usar TLS para el puerto 587');
    }

    return {
      isValid: missingFields.length === 0,
      missingFields,
      warnings
    };
  }

  /**
   * Enviar un email
   */
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    try {
      // Verificar si las notificaciones por email están habilitadas
      const emailEnabled = await ChurchConfigUtils.canSendEmailNotifications();
      if (!emailEnabled) {
        return {
          success: false,
          error: 'Las notificaciones por email están deshabilitadas en la configuración'
        };
      }

      await this.initializeTransporter();

      if (!this.transporter || !this.smtpConfig) {
        return {success: false, error: 'Transporter no configurado'};
      }

      const mailOptions: Mail.Options = {
        from: options.from ? options.from : `${this.smtpConfig.fromName} <${this.smtpConfig.from}>`,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments
      };

      if (options.cc) {
        mailOptions.cc = Array.isArray(options.cc) ? options.cc.join(', ') : options.cc;
      }

      if (options.bcc) {
        mailOptions.bcc = Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc;
      }

      const info = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error('Error sending email:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido al enviar email'
      };
    }
  }

  /**
   * Enviar email de bienvenida a nuevo miembro
   */
  async sendWelcomeEmail(memberEmail: string, memberName: string): Promise<EmailResult> {
    const churchContact = await ChurchConfigUtils.getAppContact();
    const serviceSchedule = await ChurchConfigUtils.getServiceSchedule();

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">¡Bienvenido/a a ${churchContact.name}!</h2>
        
        <p>Estimado/a <strong>${memberName}</strong>,</p>
        
        <p>Es un gozo para nosotros darte la bienvenida a nuestra familia en Cristo. Estamos emocionados de tenerte como parte de nuestra congregación.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #374151; margin-top: 0;">Horarios de nuestros servicios:</h3>
          <ul style="color: #6b7280;">
            <li><strong>Servicio dominical:</strong> ${serviceSchedule.sunday}</li>
            <li><strong>Servicio entre semana:</strong> ${serviceSchedule.midweek}</li>
            <li><strong>Reunión de oración:</strong> ${serviceSchedule.prayer}</li>
          </ul>
        </div>
        
        <p>Si tienes alguna pregunta o necesitas más información, no dudes en contactarnos:</p>
        <ul>
          ${churchContact.phone ? `<li><strong>Teléfono:</strong> ${churchContact.phone}</li>` : ''}
          ${churchContact.email ? `<li><strong>Email:</strong> ${churchContact.email}</li>` : ''}
          ${churchContact.address ? `<li><strong>Dirección:</strong> ${churchContact.address}</li>` : ''}
        </ul>
        
        <p>Esperamos verte pronto en nuestros servicios.</p>
        
        <p>Bendiciones,<br>
        <strong>${churchContact.name}</strong></p>
      </div>
    `;

    const text = `
      ¡Bienvenido/a a ${churchContact.name}!
      
      Estimado/a ${memberName},
      
      Es un gozo para nosotros darte la bienvenida a nuestra familia en Cristo.
      
      Horarios de servicios:
      - ${serviceSchedule.sunday}
      - ${serviceSchedule.midweek}
      - ${serviceSchedule.prayer}
      
      Contacto:
      ${churchContact.phone ? `Teléfono: ${churchContact.phone}` : ''}
      ${churchContact.email ? `Email: ${churchContact.email}` : ''}
      ${churchContact.address ? `Dirección: ${churchContact.address}` : ''}
      
      Bendiciones,
      ${churchContact.name}
    `;

    return await this.sendEmail({
      to: memberEmail,
      subject: `¡Bienvenido/a a ${churchContact.name}!`,
      html,
      text
    });
  }

  /**
   * Enviar recordatorio de evento
   */
  async sendEventReminder(
    recipients: string[],
    eventName: string,
    eventDate: Date,
    eventDetails?: string
  ): Promise<EmailResult> {
    const churchContact = await ChurchConfigUtils.getAppContact();
    const formattedDate = await ChurchConfigUtils.formatDate(eventDate);

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">📅 Recordatorio de Evento</h2>
        
        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
          <h3 style="color: #991b1b; margin-top: 0;">${eventName}</h3>
          <p style="color: #7f1d1d; margin: 10px 0;">
            <strong>Fecha:</strong> ${formattedDate}
          </p>
          ${eventDetails ? `<p style="color: #7f1d1d;">${eventDetails}</p>` : ''}
        </div>
        
        <p>Te esperamos en este importante evento de nuestra iglesia.</p>
        
        <p>Bendiciones,<br>
        <strong>${churchContact.name}</strong></p>
      </div>
    `;

    return await this.sendEmail({
      to: recipients,
      subject: `Recordatorio: ${eventName}`,
      html
    });
  }

  /**
   * Enviar notificación de ofrenda/diezmo
   */
  async sendDonationReceipt(
    donorEmail: string,
    donorName: string,
    amount: number,
    donationType: 'tithe' | 'offering' | 'donation'
  ): Promise<EmailResult> {
    const churchContact = await ChurchConfigUtils.getAppContact();
    const formattedAmount = await ChurchConfigUtils.formatCurrency(amount);

    const typeLabels = {
      tithe: 'Diezmo',
      offering: 'Ofrenda',
      donation: 'Donación'
    };

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">🙏 Recibo de ${typeLabels[donationType]}</h2>
        
        <p>Estimado/a <strong>${donorName}</strong>,</p>
        
        <p>Agradecemos tu generosa contribución. Que Dios bendiga tu corazón dadivoso.</p>
        
        <div style="background: #f0fdf4; border: 2px solid #059669; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #047857; margin-top: 0;">Detalles de la contribución:</h3>
          <p style="color: #065f46; margin: 10px 0; font-size: 18px;">
            <strong>Tipo:</strong> ${typeLabels[donationType]}<br>
            <strong>Cantidad:</strong> ${formattedAmount}<br>
            <strong>Fecha:</strong> ${await ChurchConfigUtils.formatDate(new Date())}
          </p>
        </div>
        
        <p style="font-style: italic; color: #6b7280;">
          "Cada uno dé como propuso en su corazón: no con tristeza, ni por necesidad, 
          porque Dios ama al dador alegre." - 2 Corintios 9:7
        </p>
        
        <p>Bendiciones,<br>
        <strong>${churchContact.name}</strong></p>
      </div>
    `;

    return await this.sendEmail({
      to: donorEmail,
      subject: `Recibo de ${typeLabels[donationType]} - ${formattedAmount}`,
      html
    });
  }

  /**
   * Enviar múltiples emails (newsletter, anuncios masivos)
   */
  async sendBulkEmail(
    recipients: string[],
    subject: string,
    htmlContent: string,
    textContent?: string
  ): Promise<{ successful: number; failed: number; errors: string[] }> {
    const results = {
      successful: 0,
      failed: 0,
      errors: [] as string[]
    };

    // Enviar en lotes para evitar sobrecargar el servidor SMTP
    const batchSize = 10;
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);

      try {
        const result = await this.sendEmail({
          bcc: batch, // Usar BCC para envío masivo
          to: '', // To vacío cuando se usa BCC
          subject,
          html: htmlContent,
          text: textContent
        });

        if (result.success) {
          results.successful += batch.length;
        } else {
          results.failed += batch.length;
          results.errors.push(result.error || 'Error desconocido');
        }
      } catch (error) {
        results.failed += batch.length;
        results.errors.push(error instanceof Error ? error.message : 'Error desconocido');
      }

      // Pausa pequeña entre lotes
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return results;
  }

  /**
   * Limpiar recursos
   */
  async close(): Promise<void> {
    if (this.transporter) {
      this.transporter.close();
      this.transporter = null;
      this.smtpConfig = null;
    }
  }

  /**
   * Obtener configuración SMTP actual (sin contraseña)
   */
  async getCurrentConfig(): Promise<Omit<SMTPConfig, 'auth'> & { hasAuth: boolean }> {
    const config = await this.getSMTPConfig();
    return {
      host: config.host,
      port: config.port,
      secure: config.secure,
      from: config.from,
      fromName: config.fromName,
      hasAuth: !!(config.auth.user && config.auth.pass)
    };
  }
}

// Exportar instancia singleton
export const emailManager = EmailManager.getInstance();