import {NewEventAttendance, eventAttendances} from "@/drizzle/schema";
import {EventAttendanceRepository} from "@/repositories/eventAttendanceRepository";
import {EventRepository} from "@/repositories/eventRepository";
import {BaseService} from "@/lib/baseService";
import {and, eq} from "drizzle-orm";
import {endOfMonth, format, startOfMonth} from "date-fns";

class EventAttendanceServiceClass extends BaseService<typeof EventAttendanceRepository, NewEventAttendance, any> {
  constructor() {
    super(EventAttendanceRepository);
  }

  /**
   * Get eventAttendance by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      date: {field: eventAttendances.date, type: 'exact' as const}
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      date: eventAttendances.date,
      createdAt: eventAttendances.createdAt,
      updatedAt: eventAttendances.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: eventAttendances.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewEventAttendance): Promise<NewEventAttendance> {
    const date = format(data.date, 'yyyy-MM-dd')

    const result = await this.repository.db.select({id: eventAttendances.id}).from(eventAttendances).where(
      and(
        // @ts-ignore
        eq(eventAttendances.date, date),
        eq(eventAttendances.eventId, data.eventId),
        eq(eventAttendances.memberId, data.memberId)
      )
    )

    if (result.length > 0) {
      throw new Error('Ya existe un registro con esos datos');
    }

    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewEventAttendance>): Promise<Partial<NewEventAttendance>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics(churchId: number | null = null) {
    const now = new Date()
    const startOfCurrentMonth = startOfMonth(now)
    const endOfCurrentMonth = endOfMonth(now)
    const eventsByMonth = await EventRepository.getEventsByMonth(startOfCurrentMonth, endOfCurrentMonth)
    const averageAttendance = await EventRepository.getAverageAttendance(now)
    const eventsByDateRange = await EventRepository.getEventsByDateRange(startOfCurrentMonth, endOfCurrentMonth)
    const activeMembers = await EventRepository.getActiveMembers()

    const currentMonthAverageAttendance = await this.repository.getCurrentMonthAverageAttendance()
    const previousMonthAverageAttendance = await this.repository.getPreviousMonthAverageAttendance()
    const overallAverageAttendance = await this.repository.getOverallAverageAttendance()

    let growthPercentage = 0;

    if (previousMonthAverageAttendance === 0) {
      if (currentMonthAverageAttendance > 0) {
        growthPercentage = 100;
      } else {
        growthPercentage = 0;
      }
    } else {
      growthPercentage = ((currentMonthAverageAttendance - previousMonthAverageAttendance) / previousMonthAverageAttendance) * 100;
    }

    return {
      eventsByMonth,
      averageAttendance,
      eventsByDateRange,
      activeMembers,
      currentMonthAverageAttendance,
      previousMonthAverageAttendance,
      overallAverageAttendance,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
    }
  }
}

export const EventAttendanceService = new EventAttendanceServiceClass();
