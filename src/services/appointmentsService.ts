import { NewAppointment, appointments } from "@/drizzle/schema/appointments"
import { AppointmentsRepository } from "@/repositories/appointmentsRepository"
import { BaseService, ServiceContext } from "@/services/baseService"
import { eq, gte, sql } from "drizzle-orm"
import { render } from "@react-email/render"
import EmailAppointment from "@/emails/new-appointment"
import { createElement } from "react"
import { configManager } from "@/services/configManager"
import { MemberService } from "@/modules/members/services/memberService"
import { ChurchService } from "@/modules/churches/services/churchService"
import { AuditLogService } from "@/services/auditLogService"

class AppointmentsServiceClass extends BaseService<typeof AppointmentsRepository, NewAppointment, any> {
  constructor() {
    super(AppointmentsRepository as any)
  }

  async getByTitle(title: string) {
    return await (this.repository as any).findByTitle(title)
  }

  protected getFilterConfig() {
    return {
      search: { field: appointments.title, type: 'search' as const },
      type: { field: appointments.type, type: 'exact' as const },
      status: { field: appointments.status, type: 'exact' as const },
      priority: { field: appointments.priority, type: 'exact' as const },
      date: { field: appointments.date, type: 'exact' as const },
    }
  }

  protected getSortConfig() {
    return {
      title: appointments.title,
      date: appointments.date,
      createdAt: appointments.createdAt,
      updatedAt: appointments.updatedAt,
    }
  }

  protected getDefaultSort() {
    return { field: appointments.date, direction: 'desc' as const }
  }

  protected async beforeCreate(data: NewAppointment): Promise<NewAppointment> {
    return {
      ...data,
      status: data.status || "programada",
      isRecurring: data.isRecurring || false,
      sendReminder: data.sendReminder || false,
      privacy: data.privacy || "publica",
      color: data.color || "#2D9CDB",
    }
  }

  protected async beforeUpdate(id: number, data: Partial<NewAppointment>): Promise<Partial<NewAppointment>> {
    return data
  }

  public async getStatistics() {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalResult] = await (this.repository as any).db.select({ total: sql<number>`COUNT(*)` }).from(appointments)
    const [scheduledResult] = await (this.repository as any).db
      .select({ scheduled: sql<number>`COUNT(*)` })
      .from(appointments)
      .where(eq(appointments.status, "programada"))

    const [completedResult] = await (this.repository as any).db
      .select({ completed: sql<number>`COUNT(*)` })
      .from(appointments)
      .where(eq(appointments.status, "completada"))

    const [thisMonthResult] = await (this.repository as any).db
      .select({ thisMonth: sql<number>`COUNT(*)` })
      .from(appointments)
      .where(gte(appointments.createdAt, firstDayOfMonth))

    const total = totalResult.total
    const scheduled = scheduledResult.scheduled
    const completed = completedResult.completed
    const thisMonth = thisMonthResult.thisMonth

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, scheduled, completed, thisMonth, completionRate }
  }

  public async getByDateRange(startDate: Date, endDate: Date) {
    return await (this.repository as any).db
      .select()
      .from(appointments)
      .where(sql`${appointments.date} >= ${startDate} AND ${appointments.date} <= ${endDate}`)
      .orderBy(appointments.date)
  }

  public async getUpcoming(limit: number = 10) {
    const now = new Date()
    return await (this.repository as any).db
      .select()
      .from(appointments)
      .where(sql`${appointments.date} >= ${now} AND ${appointments.status} = 'programada'`)
      .orderBy(appointments.date)
      .limit(limit)
  }

  public async getWithRelations(id: number) {
    return await (this.repository as any).findWithRelations(id)
  }

  private async sendEmail(data: any) {
    try {
      // Resolve recipients (pastor and member)
      const recipients: string[] = []
      let pastorName: string | undefined
      let churchName = 'Administración Iglesia'
      let contactEmail: string | null = null
      let contactPhone: string | null = null

      if (data.pastorId) {
        const [pastor] = await MemberService.show(Number(data.pastorId))
        if (pastor?.email) recipients.push(pastor.email)
        if (pastor?.firstName || pastor?.lastName) {
          pastorName = `${pastor.firstName ?? ''} ${pastor.lastName ?? ''}`.trim()
        }
        if (pastor?.churchId) {
          const [church] = await ChurchService.show(Number(pastor.churchId))
          if (church) {
            churchName = church.name ?? churchName
            contactEmail = church.email ?? null
            contactPhone = church.phone ?? null
          }
        }
      }

      if (data.memberId) {
        const memberData = await MemberService.show(Number(data.memberId))
        const member = memberData[0]
        if (member?.email) recipients.push(member.email)
        // If no church from pastor, try from member
        if ((!contactEmail || !contactPhone || churchName === 'Administración Iglesia') && member?.churchId) {
          const [church] = await ChurchService.show(Number(member.churchId))
          if (church) {
            churchName = church.name ?? churchName
            contactEmail = contactEmail ?? (church.email ?? null)
            contactPhone = contactPhone ?? (church.phone ?? null)
          }
        }
      }

      if (recipients.length === 0) {
        return
      }

      const formattedDate = new Date(data.date).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })

      const logo = await configManager.getString('app_logo')

      const emailElement = createElement(EmailAppointment, {
        logo,
        title: data.title,
        date: formattedDate,
        time: data.time,
        location: data.location,
        type: data.type,
        person: data.person,
        pastorName,
        channel: data.channel,
        meetingLink: data.meetingLink,
        churchName,
        contactEmail,
        contactPhone,
        customMessage: `Se ha programado la cita "${data.title}". ¡Te esperamos!`
      })

      const emailHtml = await render(emailElement)
      const { emailQueue } = await import("@/services/email/emailQueue")

      await Promise.all(
        recipients.map(async (to: string) =>
          emailQueue.addToQueue('raw', {
            options: {
              to,
              subject: `Nueva cita: ${data.title}`,
              html: emailHtml,
            }
          })
        )
      )
    } catch (e) {
      console.log(e)
    }
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "appointments",
          entityId: String(data.id),
          description: `Cita creada: ${data.title}`,
          metadata: { payload: { ...data, password: undefined } },
          success: true,
        })
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    // Send appointment email
    this.sendEmail(data)
    return data
  }
}

export const AppointmentsService = new AppointmentsServiceClass()
