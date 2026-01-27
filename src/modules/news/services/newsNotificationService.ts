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

interface NewsData {
  id: number;
  churchId?: number | null;
  title: string;
  content: string;
  category: string;
  date: Date | string;
  notificationRecipients: NotificationRecipients;
  fileId?: number | null;
}

class NewsNotificationServiceClass {
  /**
   * Get all recipient emails based on notificationRecipients configuration
   */
  async getRecipients(notificationRecipients: NotificationRecipients, churchId?: number): Promise<Array<{ id: number; email: string; firstName: string; lastName: string }>> {
    return NotificationRecipientsBaseService.getRecipients(notificationRecipients, churchId);
  }

  /**
   * Send news notifications to configured recipients
   */
  async sendNewsNotifications(newsData: NewsData) {
    try {
      // Get church information
      if (!newsData.churchId) {
        console.log('No church ID provided for news, skipping notifications');
        return { success: false, message: 'No church ID provided' };
      }

      const churchesData = await ChurchService.findBy(churches.id, newsData.churchId);
      if (!churchesData || !churchesData.length) {
        console.log('Church not found for news');
        return { success: false, message: 'Church not found' };
      }

      const church = churchesData[0];

      // Check if news notifications are enabled
      const templateIdStr = await ChurchService.getMetaValue(church.id, 'news_notification_email_template');
      if (!templateIdStr) {
        console.log('News notification template not configured for church');
        return { success: false, message: 'News notification template not configured' };
      }

      // Get the email template
      const templateId = Number.parseInt(templateIdStr);
      const templates: CommunicationTemplate[] | null = await CommunicationTemplateService.findBy(communicationTemplates.id, templateId);
      if (!templates || !templates.length) {
        console.log('News notification template not found');
        return { success: false, message: 'News notification template not found' };
      }

      const template = templates[0];

      // Get recipients based on configuration
      const recipients = await this.getRecipients(newsData.notificationRecipients, newsData.churchId);

      if (!recipients.length) {
        console.log('No recipients found for news notifications');
        return { success: false, message: 'No recipients found' };
      }

      // Format news date
      const formattedDate = new Date(newsData.date).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Get file URL if exists
      let image = '';
      if (newsData.fileId) {
        try {
          const fileData = await db.select({ url: files.url }).from(files).where(eq(files.id, newsData.fileId));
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
          // Render template with news data
          const content = {
            title: newsData.title,
            content: newsData.content,
            category: newsData.category,
            date: newsData.date,
            formattedDate: formattedDate,
            memberName: `${recipient.firstName} ${recipient.lastName}`,
            memberEmail: recipient.email,
            firstName: recipient.firstName,
            lastName: recipient.lastName,
            churchName: church.name,
            churchEmail: church.email,
            churchPhone: church.phone,
            image: image,
          }

          const result = await TemplateProcessor.render(
            { ...template, entityType: 'new' },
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
          console.error('Error queueing news notification email:', err);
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
      console.error('Error sending news notifications:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }
}

export const NewsNotificationService = new NewsNotificationServiceClass();
