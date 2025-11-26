import { db } from "@/drizzle/db";
import { members, churches, communicationTemplates } from "@/drizzle/schema";
import { services } from "@/drizzle/schema/services";
import { eq, and } from "drizzle-orm";
import { ChurchService } from "@/modules/churches/services/churchService";
import { CommunicationTemplateService } from "@/services/communicationTemplateService";
import { TemplateProcessor } from "@/lib/templateProcessor";
import { CommunicationTemplate } from "@/types/communicationTemplates";
import { DateService } from "@/modules/core/services/dateService";

interface ServiceData {
  id: number;
  churchId: number | null;
  name: string;
  day: number;
  time: string;
  description: string | null;
  expectedAttendees: number | null;
}

class ServiceNotificationServiceClass {
  /**
   * Get services for a specific day of the week
   * @param dayOfWeek - Day of the week (0 = Sunday, 1 = Monday, etc.)
   */
  async getServicesByDay(dayOfWeek: number): Promise<ServiceData[]> {
    const servicesData = await db
      .select()
      .from(services)
      .where(eq(services.day, dayOfWeek));

    return servicesData;
  }

  /**
   * Get all active members from a specific church
   */
  async getServiceRecipients(churchId: number): Promise<Array<{ id: number; email: string; firstName: string; lastName: string }>> {
    const recipients = await db
      .select({
        id: members.id,
        email: members.email,
        firstName: members.firstName,
        lastName: members.lastName,
      })
      .from(members)
      .where(
        and(
          eq(members.churchId, churchId),
          eq(members.status, 'activo')
        )
      );

    // Filter out recipients without email and ensure type safety
    return recipients.filter((r): r is { id: number; email: string; firstName: string; lastName: string } =>
      r.email !== null && r.email !== undefined && r.email.trim() !== ''
    );
  }

  /**
   * Send service reminders for tomorrow's services
   */
  async sendServiceReminders(): Promise<{
    success: boolean;
    message?: string;
    stats?: {
      servicesProcessed: number;
      totalRecipients: number;
      totalQueued: number;
      errors: number;
    };
  }> {
    try {
      // Calculate tomorrow's day of week using DateService (timezone-aware)
      const tomorrow = await DateService.addDays(1);
      const tomorrowDayOfWeek = await DateService.getDayOfWeek(tomorrow);

      console.log(`[ServiceNotificationService] Tomorrow: ${await DateService.format(tomorrow, 'yyyy-MM-dd HH:mm:ss')}`);
      console.log(`[ServiceNotificationService] Day of week: ${tomorrowDayOfWeek}`);
      console.log(`[ServiceNotificationService] Buscando servicios para mañana (día ${tomorrowDayOfWeek})`);

      // Get services for tomorrow
      const tomorrowServices = await this.getServicesByDay(tomorrowDayOfWeek);

      if (!tomorrowServices.length) {
        console.log('[ServiceNotificationService] No hay servicios programados para mañana');
        return {
          success: true,
          message: 'No hay servicios programados para mañana',
          stats: {
            servicesProcessed: 0,
            totalRecipients: 0,
            totalQueued: 0,
            errors: 0,
          }
        };
      }

      console.log(`[ServiceNotificationService] Encontrados ${tomorrowServices.length} servicios para mañana`);

      let totalRecipients = 0;
      let totalQueued = 0;
      let totalErrors = 0;

      // Process each service
      for (const service of tomorrowServices) {
        if (!service.churchId) {
          console.log(`[ServiceNotificationService] Servicio ${service.id} no tiene iglesia asignada, saltando...`);
          continue;
        }

        try {
          const result = await this.sendServiceReminder(service, tomorrow);
          totalRecipients += result.totalRecipients;
          totalQueued += result.queued;
          totalErrors += result.errors;
        } catch (error) {
          console.error(`[ServiceNotificationService] Error procesando servicio ${service.id}:`, error);
          totalErrors++;
        }
      }

      return {
        success: true,
        stats: {
          servicesProcessed: tomorrowServices.length,
          totalRecipients,
          totalQueued,
          errors: totalErrors,
        }
      };
    } catch (error) {
      console.error('[ServiceNotificationService] Error enviando recordatorios de servicios:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  /**
   * Send reminder for a specific service
   */
  private async sendServiceReminder(
    service: ServiceData,
    serviceDate: Date
  ): Promise<{
    totalRecipients: number;
    queued: number;
    errors: number;
  }> {
    if (!service.churchId) {
      throw new Error('Service does not have a church assigned');
    }

    // Get church information
    const churchesData = await ChurchService.findBy(churches.id, service.churchId);
    if (!churchesData || !churchesData.length) {
      console.log(`[ServiceNotificationService] Iglesia ${service.churchId} no encontrada`);
      throw new Error('Church not found');
    }

    const church = churchesData[0];

    // Check if service reminders are enabled
    const templateIdStr = await ChurchService.getMetaValue(church.id, 'service_reminder_email_template');
    if (!templateIdStr) {
      console.log(`[ServiceNotificationService] Plantilla de recordatorio de servicio no configurada para iglesia ${church.id}`);
      return { totalRecipients: 0, queued: 0, errors: 0 };
    }

    // Get the email template
    const templateId = Number.parseInt(templateIdStr);
    const templates: CommunicationTemplate[] | null = await CommunicationTemplateService.findBy(
      communicationTemplates.id,
      templateId
    );
    if (!templates || !templates.length) {
      console.log(`[ServiceNotificationService] Plantilla de recordatorio de servicio no encontrada (ID: ${templateId})`);
      return { totalRecipients: 0, queued: 0, errors: 0 };
    }

    const template = templates[0];

    // Get recipients
    const recipients = await this.getServiceRecipients(service.churchId);

    if (!recipients.length) {
      console.log(`[ServiceNotificationService] No hay destinatarios para el servicio ${service.id}`);
      return { totalRecipients: 0, queued: 0, errors: 0 };
    }

    console.log(`[ServiceNotificationService] Enviando recordatorios a ${recipients.length} miembros para servicio "${service.name}"`);

    // Format service date using DateService (timezone-aware)
    const formattedDate = await DateService.formatLong(serviceDate);

    // Send emails using queue
    const { emailQueue } = await import("@/services/email/emailQueue");
    let queued = 0;
    let errors = 0;

    for (const recipient of recipients) {
      try {
        // Prepare template variables
        const content = {
          // Service variables
          serviceName: service.name,
          serviceTime: service.time,
          serviceDate: formattedDate,
          serviceDescription: service.description || '',

          // Member variables
          memberName: `${recipient.firstName} ${recipient.lastName}`,
          firstName: recipient.firstName,
          lastName: recipient.lastName,
          memberEmail: recipient.email,

          // Church variables
          churchName: church.name,
          churchLocation: church.address || '',
          churchEmail: church.email,
          churchPhone: church.phone,

          // Additional variables for compatibility
          name: service.name,
          time: service.time,
          calendarUrl: '#', // TODO: Implement calendar URL generation
        };

        const result = await TemplateProcessor.render(
          { ...template, entityType: 'service' },
          content
        );

        await emailQueue.addToQueue('raw', {
          options: {
            from: `${church.name} <${church.email}>`,
            subject: TemplateProcessor.replaceVariables(
              template.subject as string,
              content,
              []
            ),
            to: recipient.email,
            html: result.html,
          }
        });
        queued++;
      } catch (err) {
        console.error(`[ServiceNotificationService] Error encolando email para miembro ${recipient.id}:`, err);
        errors++;
      }
    }

    console.log(`[ServiceNotificationService] Servicio "${service.name}": ${queued} emails encolados, ${errors} errores`);

    return {
      totalRecipients: recipients.length,
      queued,
      errors,
    };
  }
}

export const ServiceNotificationService = new ServiceNotificationServiceClass();
