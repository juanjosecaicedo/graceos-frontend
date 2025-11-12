import {NewMember, members, communicationTemplates} from "@/drizzle/schema";
import {MemberRepository} from "@/repositories/memberRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {db} from "@/drizzle/db";
import {and, count, eq, inArray} from "drizzle-orm";
import {AuditLogService} from "@/services/auditLogService";
import {PaginatedResponse, SortOptions} from "@/lib/searchCriteriaBuilder";
import {ChurchService} from "@/modules/churches/services/churchService";
import {CommunicationTemplateService} from "@/services/communicationTemplateService";
import {CommunicationTemplate} from "@/types/communicationTemplates"
import {TemplateProcessor} from "@/lib/templateProcessor";
import {Member} from "@/types/members";

class MemberServiceClass extends BaseService<typeof MemberRepository, NewMember, any> {
  constructor() {
    super(MemberRepository);
  }


  /**
   * Get member by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: members.firstName, type: 'search' as const},
      status: {field: members.status, type: 'exact' as const},
      churchId: {field: members.churchId, type: 'exact' as const},
      churchIds: {field: members.churchId, type: 'in' as const},
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      firstName: members.firstName,
      lastName: members.lastName,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt
    };
  }


  async fieldData(
    page: number,
    perPage: number,
    filters?: Record<string, any>,
    sortOptions?: SortOptions | undefined): Promise<PaginatedResponse<any>> {

    return this.repository.field(
      page,
      perPage,
      filters,
      this.getFilterConfig(),
      sortOptions,
      this.getSortConfig(),
      this.getDefaultSort()
    );
  }


  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: members.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewMember): Promise<NewMember> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewMember>): Promise<Partial<NewMember>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics(churchIds: number[] | undefined) {

    const conditions = [
      eq(members.status, 'activo'),
    ];

    if (churchIds) {
      conditions.push(inArray(members.churchId, churchIds))
    }

    const totalMembers = await this.repository.db.select({count: count()}).from(members).where(
      and(...conditions)
    )
    console.log(totalMembers)

    const totalMembersCurrentMonth = await this.repository.getTotalMembersCurrentMonth(churchIds);
    const totalMembersPreviousMonth = await this.repository.getTotalMembersPreviousMonth(churchIds);
    const memberGrowthChartData = await this.repository.getMemberGrowthChartData(new Date().getFullYear(), 6, churchIds);

    let growthPercentage = 0;

    if (totalMembersPreviousMonth === 0) {
      growthPercentage = totalMembersCurrentMonth > 0 ? 100 : 0;
    } else {
      growthPercentage = ((totalMembersCurrentMonth - totalMembersPreviousMonth) / totalMembersPreviousMonth) * 100;
    }


    return {
      totalMembersCurrentMonth,
      totalMembersPreviousMonth,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      totalMembers: totalMembers[0]?.count || 0,
      memberGrowthChartData,
    }
  }


  async getMembersForField() {
    const data = await db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      eq(members.status, 'activo')
    )
    return {data}
  }

  public async getMembersForChurch(churchIds: number[]) {
    return db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      inArray(members.churchId, churchIds)
    );
  }


  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewMember & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "members",
          entityId: String(data.id),
          description: `Miembro creado: ${data.firstName ?? data.id}`,
          metadata: {payload: data},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    await this.sentWelcomeEmail(data)

    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewMember & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "members",
          entityId: String(id),
          description: `Miembro actualizado: ${data[0].firstName ?? id}`,
          metadata: {payload: data},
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
          entity: "members",
          entityId: String(data.id),
          description: `Miembro eliminado: ${id}`,
          metadata: {payload: data},
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }

  public async sentWelcomeEmail(member: NewMember) {
    try {

      if (!member || !member.churchId) return

      const enable_welcome_message_sending = await ChurchService.getMetaValue(member.churchId, 'enable_welcome_message_sending')
      const church_welcome_email_template = await ChurchService.getMetaValue(member.churchId, 'church_welcome_email_template')
      if (enable_welcome_message_sending === '1' && church_welcome_email_template) {

        /**
         * Get template by id
         * @param enable_welcome_message_sending
         * @var template CommunicationTemplate[]|null
         */
        const templates: CommunicationTemplate[] | null = await CommunicationTemplateService.findBy(communicationTemplates.id, Number.parseInt(church_welcome_email_template))
        if (!templates || !templates.length) {
          throw new Error("Template no encontrado")
        }

        const {churches: churchesSchema} = await import("@/drizzle/schema");

        const churches = await ChurchService.findBy(churchesSchema.id, member.churchId)
        if (!churches) {
          throw new Error("Iglesia no encontrada")
        }


        const template = templates[0]
        console.log(template)
        const result = await TemplateProcessor.render({...template, entityType: 'member'}, {
          ...member,
          fullName: `${member.firstName} ${member.lastName}`,
          churchName: churches[0].name,
          churchEmail: churches[0].email
        })

        const church = churches[0]
        const {emailQueue} = await import("@/services/email/emailQueue");
        await emailQueue.addToQueue('raw', {
          options: {
            from: `${church.name} <${church.email}>`,
            subject: TemplateProcessor.replaceVariables(template.subject as string, {churchName: churches[0].name}, []),
            to: member.email,
            html: result.html,
          }
        })
      }
    } catch (e) {
      console.error("Error sending welcome email:", e)
    }
  }
}

export const MemberService = new MemberServiceClass();
