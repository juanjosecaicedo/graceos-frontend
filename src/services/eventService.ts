import {NewEvent, events} from "@/drizzle/schema";
import {EventRepository} from "@/repositories/eventRepository";
import {BaseService} from "@/lib/baseService";
import {endOfMonth, endOfWeek, startOfMonth, startOfWeek} from "date-fns";
import {SortOptions} from "@/lib/searchCriteriaBuilder";

class EventServiceClass extends BaseService<typeof EventRepository, NewEvent, any> {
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
      search: {field: events.title, type: 'search' as const},
      type: {field: events.title, type: 'exact' as const},
      date: {field: events.date, type: 'exact' as const},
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
    return {field: events.createdAt, direction: 'desc' as const};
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

  public async getStatistics() {
    const now = new Date();
    const weekStart = startOfWeek(now, {weekStartsOn: 1});
    const weekEnd = endOfWeek(now, {weekStartsOn: 1});

    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const completedEvents = await this.repository.getCompletedEvents(now);
    const upcomingEventsThisWeek = await this.repository.getUpcomingEventsThisWeek(weekStart, weekEnd);
    const totalAttendance = await this.repository.getTotalAttendance(now);
    const totalCapacity = await this.repository.getTotalCapacity(now);
    const eventsOfMonth = await this.repository.getEventsOfMonth(monthStart, monthEnd);

    const totalEventsCurrentMonth = await this.repository.getTotalEventsCurrentMonth();
    const totalEventsPreviousMonth = await this.repository.getTotalEventsPreviousMonth();
    const eventsByMonthChart =  await this.repository.getEventsByMonthChart();


    const averageAttendancePerEvent = completedEvents.total > 0
      ? totalAttendance.total / completedEvents.total
      : 0;

    const attendanceRate = totalCapacity.total > 0
      ? totalAttendance.total / totalCapacity.total
      : null;

    let growthPercentage = 0;

    if (totalEventsPreviousMonth === 0) {
      growthPercentage = totalEventsCurrentMonth > 0 ? 100 : 0;
    }else  {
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
}

export const EventService = new EventServiceClass();
