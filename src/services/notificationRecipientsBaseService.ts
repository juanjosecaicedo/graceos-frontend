import { db } from "@/drizzle/db";
import { members, churchDistricts } from "@/drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { NotificationRecipients } from "@/modules/events/types";

export class NotificationRecipientsBaseService {
  /**
   * Get all recipient emails based on notificationRecipients configuration
   */
  static async getRecipients(notificationRecipients: NotificationRecipients, churchId?: number): Promise<Array<{ id: number; email: string; firstName: string; lastName: string }>> {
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
        const { memberTeams } = await import("@/drizzle/schema");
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
}
