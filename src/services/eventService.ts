import { NewEvent, events } from "@/drizzle/schema";
import { EventRepository } from "@/repositories/eventRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import { render } from "@react-email/render";
import EmailEvent from "@/emails/new-event"
import { createElement } from "react";
import { configManager } from "@/services/configManager";
import { ChurchService } from "@/modules/churches/services/churchService";
import { MemberService } from "@/modules/members/services/memberService";
import { AuditLogService } from "@/services/auditLogService";

class EventServiceClass extends BaseService<typeof EventRepository, NewEvent, any> {
  private ENTITY = "Eventos"

  constructor() {
    super(EventRepository);
  }

  /**
   * Get event by name
   */
  async getByTitle(name: string) {
    return await (this.repository as any).findByTitle(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: events.title, type: 'search' as const },
      type: { field: events.title, type: 'exact' as const },
      churchId: { field: events.churchId, type: 'exact' as const },
      churchIds: { field: events.churchId, type: 'in' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: events.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewEvent): Promise<NewEvent> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewEvent>): Promise<Partial<NewEvent>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics(churchIds: number[] | undefined) {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const completedEvents = await this.repository.getCompletedEvents(now, churchIds);
    const upcomingEventsThisWeek = await this.repository.getUpcomingEventsThisWeek(weekStart, weekEnd, churchIds);
    const totalAttendance = await this.repository.getTotalAttendance(now, churchIds);
    const totalCapacity = await this.repository.getTotalCapacity(now, churchIds);
    const eventsOfMonth = await this.repository.getEventsOfMonth(monthStart, monthEnd, churchIds);

    const totalEventsCurrentMonth = await this.repository.getTotalEventsCurrentMonth(churchIds);
    const totalEventsPreviousMonth = await this.repository.getTotalEventsPreviousMonth(churchIds);
    const eventsByMonthChart = await this.repository.getEventsByMonthChart(churchIds);


    const averageAttendancePerEvent = completedEvents.total > 0
      ? totalAttendance.total / completedEvents.total
      : 0;

    const attendanceRate = totalCapacity.total > 0
      ? totalAttendance.total / totalCapacity.total
      : null;

    let growthPercentage = 0;

    if (totalEventsPreviousMonth === 0) {
      growthPercentage = totalEventsCurrentMonth > 0 ? 100 : 0;
    } else {
      growthPercentage = ((totalEventsCurrentMonth - totalEventsPreviousMonth) / totalEventsPreviousMonth) * 100;
    }

    return {
      completedEvents: completedEvents.total,
      upcomingEventsThisWeek: upcomingEventsThisWeek.total,
      totalAttendance: totalAttendance.total,
      eventsOfMonth: eventsOfMonth.total,
      totalEventsCurrentMonth,
      totalEventsPreviousMonth,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      averageAttendancePerEvent,
      attendanceRate,
      eventsByMonthChart,
    }
  }

  public async getAttendanceSummary(
    page: number,
    perPage: number,
    filters: Record<string, any> = {},
    sortOptions?: SortOptions) {
    return await this.repository.getAttendanceSummary(
      page,
      perPage,
      filters,
      sortOptions
    );
  }

  private async sendEmail(data: any) {
    try {
      if (!data.churchId) {
        throw new Error('No se proporcionó el id de la iglesia');
      }

      const churchMap = await this.getChurchById(data.churchId)
      if (!churchMap.length) {
        throw new Error('No se encontró la iglesia con el id proporcionado');
      }

      const church = churchMap[0]

      const members = await this.getMembersByChurchId(data.churchId)
      if (!members.length) {
        throw new Error('No se encontraron miembros en la iglesia con el id proporcionado');
      }

      const formattedDate = new Date(data.date).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const logo = await configManager.getString('app_logo')

      // Crear el elemento React con todas las props
      const emailElement = createElement(EmailEvent, {
        logo: logo,
        eventTitle: data.title,
        eventDate: formattedDate,
        eventTime: data.time || '7:00 PM',
        eventLocation: data.location || 'Iglesia Central',
        eventDescription: data.description || 'Te invitamos a participar de este especial evento en nuestra iglesia.',
        type: 'programming',
        churchName: church.name,
        contactEmail: church.email,
        contactPhone: church.phone,
        customMessage: `¡Nuevo evento programado: "${data.title}"! Esperamos verte allí.`
      });

      const emailHtml = await render(emailElement)
      const { emailQueue } = await import("@/services/email/emailQueue");

      await Promise.all(
        members.map(async (member: any) => {
          return await emailQueue.addToQueue('raw', {
            options: {
              to: member.email,
              subject: 'Nuevo evento evento',
              html: emailHtml,
            }
          })
        })
      )
    } catch (e) {
      console.log(e)
    }
  }

  private async getChurchById(id: number) {
    return await ChurchService.findBy('id', id);
  }

  private async getMembersByChurchId(ids: number[]) {
    return await MemberService.getMembersForChurch(ids);
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: this.ENTITY,
          entityId: String(data.id),
          description: `Evento creado: ${data.title}`,
          metadata: { payload: { ...data, password: undefined } },
          userId: ctx.userId,
          success: true,
        })
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    // Enviar correo electrónico a todos los miembros de la iglesia
    this.sendEmail(data)
    return data;
  }

  protected async afterUpdate(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Evento actualizado: ${result.title ?? id}`,
          metadata: { result },
          userId: ctx.userId,
          success: true,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return result;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Evento eliminado: ${id}`,
          metadata: { result },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return result
  }

}

export const EventService = new EventServiceClass();
