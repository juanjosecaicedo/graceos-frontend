import {members, memberTeams, NewMemberTeam, NewTeam, teams} from "@/drizzle/schema";
import {TeamRepository} from "@/repositories/teamRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {db} from "@/drizzle/db";
import {eq, sql} from "drizzle-orm";
import {AuditLogService} from "@/services/auditLogService";

class TeamServiceClass extends BaseService<typeof TeamRepository, NewTeam, any> {
  constructor() {
    super(TeamRepository);
  }

  /**
   * Get team by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: teams.name, type: 'search' as const},
      type: {field: teams.name, type: 'exact' as const},
      churchId: {field: teams.churchId, type: 'exact' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: teams.name,
      createdAt: teams.createdAt,
      updatedAt: teams.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: teams.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewTeam): Promise<NewTeam> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewTeam>): Promise<Partial<NewTeam>> {
    // Add any pre-processing logic here
    return data;
  }

  async getMembers(teamId: number) {
    try {
      return await db.select({
        id: members.id,
        email: members.email,
        firstName: members.firstName,
        lastName: members.lastName,
      }).from(members).where(
        sql`${members.id}
        NOT IN (SELECT
        ${memberTeams.memberId}
        FROM
        ${memberTeams}
        WHERE
        ${memberTeams.teamId}
        =
        ${teamId}
        )`
      );
    } catch (e) {
      throw new Error("Failed to fetch team members");
    }
  }

  async addMember(memberTeam: NewMemberTeam) {
    return await db.insert(memberTeams).values(memberTeam)
  }

  async updateMember(id: number, teamLead: boolean) {
    try {
      return await db.update(memberTeams).set({
        teamLead: teamLead
      }).where(eq(memberTeams.id, id))
    } catch (e) {
      throw new Error("Failed to update team member");
    }
  }

  async removeMembers(id: number) {
    try {
      return await db.delete(memberTeams).where(eq(memberTeams.id, id));
    } catch (e) {
      throw new Error("Failed to remove team members");
    }
  }


  async getMemberTeams(teamId: number) {
    try {
      return await db.select({
        id: memberTeams.memberId,
        memberTeamId: memberTeams.id,
        teamId: memberTeams.teamId,
        teamLead: memberTeams.teamLead,
        firstName: members.firstName,
        lastName: members.lastName,
        email: members.email,
        color: members.color,
      }).from(memberTeams)
        .innerJoin(members, eq(memberTeams.memberId, members.id))
        .where(eq(memberTeams.teamId, teamId));
    } catch (e) {
      throw new Error("Failed to fetch team members");
    }
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewTeam & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "teams",
          entityId: String(data.id),
          description: `Equipo creado: ${data.name ?? data.id}`,
          metadata: {payload: data},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewTeam & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "teams",
          entityId: String(data.id),
          description: `Equipo actualizado: ${data[0].name ?? data.id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: "teams",
          entityId: String(data.id),
          description: `Equipo eliminado: ${id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }

}

export const TeamService = new TeamServiceClass();
