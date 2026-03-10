import { NewEvent, events } from "@/drizzle/schema";
import { EventRepository } from "@/modules/events/repositories/eventRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import { EventNotificationService } from "@/modules/events/services/eventNotificationService";

class EventServiceClass extends BaseService<typeof EventRepository, NewEvent, any> {

  constructor() {
    super(EventRepository);
  }

  protected getEntityName(): string {
    return "Eventos";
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

  public async getStatistics(churchIds: number[] | undefined, year?: number) {
    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const actualYear = year || now.getFullYear();

    const completedEvents = await this.repository.getCompletedEvents(now, churchIds);
    const upcomingEventsThisWeek = await this.repository.getUpcomingEventsThisWeek(weekStart, weekEnd, churchIds);
    const totalAttendance = await this.repository.getTotalAttendance(now, churchIds);
    const totalCapacity = await this.repository.getTotalCapacity(now, churchIds);
    const eventsOfMonth = await this.repository.getEventsOfMonth(monthStart, monthEnd, churchIds);

    const totalEventsCurrentMonth = await this.repository.getTotalEventsCurrentMonth(churchIds);
    const totalEventsPreviousMonth = await this.repository.getTotalEventsPreviousMonth(churchIds);
    const eventsByMonthChart = await this.repository.getEventsChartData(churchIds, actualYear);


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

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<any> {
    // Send event notifications using the new notification service
    if (data.notificationRecipients) {
      console.log('Sending event notifications...', data);
      try {
        const result = await EventNotificationService.sendEventNotifications(data);
        console.log('Event notifications sent:', result);
      } catch (e) {
        console.error('Failed to send event notifications:', e);
      }
    }

    return data;
  }
}

export const EventService = new EventServiceClass();
