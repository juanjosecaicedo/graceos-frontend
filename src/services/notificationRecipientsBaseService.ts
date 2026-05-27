import { db } from "@/drizzle/db";
import { members, churches } from "@/drizzle/schema";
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
        if (!notificationRecipients.district_ids?.length) break;

        const churchesInDistricts = await db
          .select({
            churchId: churches.id,
          })
          .from(churches)
          .where(inArray(churches.districtId, notificationRecipients.district_ids));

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
        if (!notificationRecipients.district_coordinator_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.district_coordinator_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "members":
        if (!notificationRecipients.member_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.member_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "churches":
        if (!notificationRecipients.church_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.churchId, notificationRecipients.church_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "teams":
        if (!notificationRecipients.team_ids?.length) break;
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
              inArray(memberTeams.teamId, notificationRecipients.team_ids),
              eq(members.status, 'activo')
            )
          );
        recipients = teamMembers;
        break;

      case "team_leaders":
        if (!notificationRecipients.team_leader_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.team_leader_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "church_leaders":
        if (!notificationRecipients.church_leader_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.church_leader_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "responsible":
        if (!notificationRecipients.responsible_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.responsible_ids),
            eq(members.status, 'activo')
          )
        );
        break;

      case "shepherds":
        if (!notificationRecipients.shepherd_ids?.length) break;
        recipients = await db.select({
          id: members.id,
          email: members.email,
          firstName: members.firstName,
          lastName: members.lastName,
        }).from(members).where(
          and(
            inArray(members.id, notificationRecipients.shepherd_ids),
            eq(members.status, 'activo')
          )
        );
        break;
    }

    // Filter out recipients without email
    return recipients.filter(r => r.email);
  }
}
