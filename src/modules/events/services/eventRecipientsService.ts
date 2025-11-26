import { db } from "@/drizzle/db";
import { districts, members, churches, teams, memberTeams } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";

class EventRecipientsServiceClass {
  /**
   * Get all districts for notification recipients
   */
  async getDistricts() {
    const data = await db.select({
      id: districts.id,
      name: districts.name,
      description: districts.description,
    }).from(districts);

    return { data };
  }

  /**
   * Get district coordinators (members who coordinate districts)
   */
  async getDistrictCoordinators() {
    const data = await db
      .select({
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
      })
      .from(districts)
      .innerJoin(members, eq(districts.coordinator, members.id))
      .where(eq(members.status, 'activo'));

    return { data };
  }

  /**
   * Get all active members for notification recipients
   */
  async getMembers() {
    const data = await db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      eq(members.status, 'activo')
    );

    return { data };
  }

  /**
   * Get all churches for notification recipients
   */
  async getChurches() {
    const data = await db.select({
      id: churches.id,
      name: churches.name,
      type: churches.type,
      color: churches.color,
    }).from(churches);

    return { data };
  }

  /**
   * Get all teams for notification recipients
   */
  async getTeams() {
    const data = await db.select({
      id: teams.id,
      name: teams.name,
      color: teams.color,
    }).from(teams);

    return { data };
  }

  /**
   * Get team leaders (members who lead teams)
   */
  async getTeamLeaders() {
    const data = await db
      .select({
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
      })
      .from(memberTeams)
      .innerJoin(members, eq(memberTeams.memberId, members.id))
      .where(
        and(
          eq(memberTeams.teamLead, true),
          eq(members.status, 'activo')
        )
      );

    return { data };
  }

  /**
   * Get church leaders (responsible and assistant members)
   */
  async getChurchLeaders() {
    // Get responsible members
    const responsibles = await db
      .select({
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
      })
      .from(churches)
      .innerJoin(members, eq(churches.responsibleId, members.id))
      .where(eq(members.status, 'activo'));

    // Get assistant members
    const assistants = await db
      .select({
        id: members.id,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
      })
      .from(churches)
      .innerJoin(members, eq(churches.assistantId, members.id))
      .where(eq(members.status, 'activo'));

    // Combine and remove duplicates
    const allLeaders = [...responsibles, ...assistants];
    const uniqueLeaders = Array.from(
      new Map(allLeaders.map(leader => [leader.id, leader])).values()
    );

    return { data: uniqueLeaders };
  }

  /**
   * Get shepherds/pastors (members with isPastor = true)
   */
  async getShepherds() {
    const data = await db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      and(
        eq(members.isPastor, true),
        eq(members.status, 'activo')
      )
    );

    return { data };
  }
}

export const EventRecipientsService = new EventRecipientsServiceClass();
