import { db } from "@/drizzle/db";
import { members, districts, churches, teams, memberTeams, communicationTemplates, churchDistricts, files } from "@/drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { ChurchService } from "@/modules/churches/services/churchService";
import { CommunicationTemplateService } from "@/services/communicationTemplateService";
import { TemplateProcessor } from "@/lib/templateProcessor";
import { NotificationRecipients } from "@/modules/events/types";
import { CommunicationTemplate } from "@/types/communicationTemplates";
import { getSignedDownloadUrl } from "@/lib/s3/client";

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
    const { option } = notificationRecipients;
    let recipients: any[] = [];

    switch (option) {
      case "all":
        // Get all active members
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(eq(members.status, 'activo'));
        break;

      case "local_church":
        // Get members from the event's church
        if (!churchId) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            eq(members.churchId, churchId),
            eq(members.status, 'activo')
          )
        );
        break;

      case "districts":
        // Get all members from churches in selected districts
        if (!notificationRecipients.districtIds?.length) break;

        // Get churches that belong to the selected districts through church_districts table
        const churchesInDistricts = await db
          .select({
            churchId: churchDistricts.churchId,
          })
          .from(churchDistricts)
          .where(inArray(churchDistricts.districtId, notificationRecipients.districtIds));

        const churchIdsInDistricts = churchesInDistricts.map(c => c.churchId);

        if (churchIdsInDistricts.length > 0) {
          recipients = await db.select({
            id: members.id,
            email: members.email,
            firstName: members.firstName,
            lastName: members.lastName,
          }).from(members).where(
            and(
              inArray(members.churchId, churchIdsInDistricts),
              eq(members.status, 'activo')
            )
          );
        }
        break;

      case "district_coordinators":
        // Get coordinators of selected districts
        if (!notificationRecipients.districtCoordinatorIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.districtCoordinatorIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "members":
        // Get specific members
        if (!notificationRecipients.memberIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.memberIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "churches":
        // Get all members from selected churches
        if (!notificationRecipients.churchIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.churchId, notificationRecipients.churchIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "teams":
        // Get all members from selected teams
        if (!notificationRecipients.teamIds?.length) break;
        const teamMembers = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(memberTeams)
          .innerJoin(members, eq(memberTeams.memberId, members.id))
          .where(
            and(
              inArray(memberTeams.teamId, notificationRecipients.teamIds),
              eq(members.status, 'activo')
            )
          );
        recipients = teamMembers;
        break;

      case "team_leaders":
        // Get team leaders
        if (!notificationRecipients.teamLeaderIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.teamLeaderIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "church_leaders":
        // Get church leaders (responsible and assistants)
        if (!notificationRecipients.churchLeaderIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.churchLeaderIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "responsible":
        // Get responsible members
        if (!notificationRecipients.responsibleIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.responsibleIds),
            eq(members.status, 'activo')
          )
        );
        break;

      case "shepherds":
        // Get pastors/shepherds
        if (!notificationRecipients.shepherdIds?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.shepherdIds),
            eq(members.status, 'activo')
          )
        );
        break;
    }

    // Filter out recipients without email
    return recipients.filter(r => r.email);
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
      let fileUrl = '';
      if (eventData.fileId) {
        try {
          const fileData = await db.select({ url: files.url }).from(files).where(eq(files.id, eventData.fileId));
          if (fileData && fileData.length > 0 && fileData[0].url) {
            const signedUrl = await getSignedDownloadUrl(fileData[0].url);
            if (signedUrl) {
              fileUrl = signedUrl;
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
            image: fileUrl,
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
