import { db } from "@/drizzle/db";
import { communicationTemplates, files, churches } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { ChurchService } from "@/modules/churches/services/churchService";
import { CommunicationTemplateService } from "@/services/communicationTemplateService";
import { TemplateProcessor } from "@/lib/templateProcessor";
import { NotificationRecipients } from "@/modules/events/types";
import { CommunicationTemplate } from "@/types/communicationTemplates";
import { getSignedDownloadUrl } from "@/lib/s3/client";
import { NotificationRecipientsBaseService } from "@/services/notificationRecipientsBaseService";

interface EventData {
  id: number;
  churchId?: number;
  title: string;
  description: string;
  start: Date;
  end: Date;
  location: string;
  category: string;
  notificationRecipients: NotificationRecipients;
  fileId?: number | null;
}

class EventNotificationServiceClass {
  /**
   * Get all recipient emails based on notificationRecipients configuration
   */
  async getRecipients(notificationRecipients: NotificationRecipients, churchId?: number): Promise<Array<{ id: number; email: string; firstName: string; lastName: string }>> {
    return NotificationRecipientsBaseService.getRecipients(notificationRecipients, churchId);
  }

  /**
   * Send event notifications to configured recipients
   */
  async sendEventNotifications(eventData: EventData) {
    try {
      // Get church information
      if (!eventData.churchId) {
        console.log('No church ID provided for event, skipping notifications');
        return { success: false, message: 'No church ID provided' };
      }

      const churchesData = await ChurchService.findBy(churches.id, eventData.churchId);
      if (!churchesData || !churchesData.length) {
        console.log('Church not found for event');
        return { success: false, message: 'Church not found' };
      }

      const church = churchesData[0];

      // Check if event notifications are enabled
      const templateIdStr = await ChurchService.getMetaValue(church.id, 'event_invitation_email_template');
      if (!templateIdStr) {
        console.log('Event invitation template not configured for church');
        return { success: false, message: 'Event invitation template not configured' };
      }

      // Get the email template
      const templateId = Number.parseInt(templateIdStr);
      const templates: CommunicationTemplate[] | null = await CommunicationTemplateService.findBy(communicationTemplates.id, templateId);
      if (!templates || !templates.length) {
        console.log('Event invitation template not found');
        return { success: false, message: 'Event invitation template not found' };
      }

      const template = templates[0];

      // Get recipients based on configuration
      const recipients = await this.getRecipients(eventData.notificationRecipients, eventData.churchId);

      if (!recipients.length) {
        console.log('No recipients found for event notifications');
        return { success: false, message: 'No recipients found' };
      }

      // Format event dates
      const formattedStartDate = new Date(eventData.start).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const formattedStartTime = new Date(eventData.start).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const formattedEndTime = new Date(eventData.end).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      });

      // Get file URL if exists
      let image = '';
      if (eventData.fileId) {
        try {
          const fileData = await db.select({ url: files.url }).from(files).where(eq(files.id, eventData.fileId));
          if (fileData && fileData.length > 0 && fileData[0].url) {
            const signedUrl = await getSignedDownloadUrl(fileData[0].url);
            if (signedUrl) {
              image = signedUrl;
            }
          }
        } catch (error) {
          console.error("Error retrieving file URL for notification:", error);
        }
      }

      // Send emails using queue
      const { emailQueue } = await import("@/services/email/emailQueue");
      let queued = 0;
      const errors: Array<{ memberId: number; message: string }> = [];

      for (const recipient of recipients) {
        try {
          // Render template with event data
          // Using variables according to templateEntities.ts for 'event' entity

          const content = {
            title: eventData.title,
            description: eventData.description,
            location: eventData.location,
            category: eventData.category,
            start: eventData.start,
            end: eventData.end,

            // Custom variables from templateEntities
            eventDate: formattedStartDate,
            eventTime: `${formattedStartTime} - ${formattedEndTime}`,
            memberName: `${recipient.firstName} ${recipient.lastName}`,
            memberEmail: recipient.email,

            // Additional useful variables
            firstName: recipient.firstName,
            lastName: recipient.lastName,
            churchName: church.name,
            churchEmail: church.email,
            churchPhone: church.phone,
            image: image,
          }

          const result = await TemplateProcessor.render(
            { ...template, entityType: 'event' },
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
          console.error('Error queueing event notification email:', err);
          errors.push({
            memberId: recipient.id,
            message: err instanceof Error ? err.message : 'Error desconocido'
          });
        }
      }

      return {
        success: true,
        totalRecipients: recipients.length,
        queued,
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      console.error('Error sending event notifications:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }
}

export const EventNotificationService = new EventNotificationServiceClass();
