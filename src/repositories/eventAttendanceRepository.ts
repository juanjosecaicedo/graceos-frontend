import {NewEventAttendance, eventAttendances, events} from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import {and, eq, sql} from "drizzle-orm";

class EventAttendanceRepositoryClass extends BaseRepository<typeof eventAttendances, NewEventAttendance, any> {
  constructor() {
    super(eventAttendances, eventAttendances.id);
  }


  /**
   * Get all eventAttendances with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {

    };

    const sortConfig = {
      createdAt: eventAttendances.createdAt,
      updatedAt: eventAttendances.updatedAt
    };

    const defaultSort = { field: eventAttendances.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  /**
   * Obtiene el promedio de asistencia del mes actual
   */
  async getCurrentMonthAverageAttendance(): Promise<number> {
    const result = await this.db.select({
      averageAttendance: sql`
      CASE 
        WHEN COUNT(DISTINCT ${events.id}) = 0 THEN 0
        ELSE ROUND(COUNT(${eventAttendances.id}) / COUNT(DISTINCT ${events.id}), 2)
      END
    `.as('averageAttendance')
    })
      .from(eventAttendances)
      .innerJoin(events, eq(eventAttendances.eventId, events.id))
      .where(
        and(
          sql`MONTH(${events.date}) = MONTH(CURDATE())`,
          sql`YEAR(${events.date}) = YEAR(CURDATE())`
        )
      );

    return Number(result[0]?.averageAttendance || 0);
  }

  /**
   * Obtiene el promedio de asistencia del mes pasado
   */
  async getPreviousMonthAverageAttendance(): Promise<number> {
    const result = await this.db.select({
      averageAttendance: sql`
      CASE 
        WHEN COUNT(DISTINCT ${events.id}) = 0 THEN 0
        ELSE ROUND(COUNT(${eventAttendances.id}) / COUNT(DISTINCT ${events.id}), 2)
      END
    `.as('averageAttendance')
    })
      .from(eventAttendances)
      .innerJoin(events, eq(eventAttendances.eventId, events.id))
      .where(
        and(
          sql`MONTH(${events.date}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`,
          sql`YEAR(${events.date}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
        )
      );

    return Number(result[0]?.averageAttendance || 0);
  }

  /**
   * Obtiene el promedio general de asistencia (todos los eventos)
   */
  async getOverallAverageAttendance(): Promise<number> {
    const result = await this.db.select({
      averageAttendance: sql`
      CASE 
        WHEN COUNT(DISTINCT ${events.id}) = 0 THEN 0
        ELSE ROUND(COUNT(${eventAttendances.id}) / COUNT(DISTINCT ${events.id}), 2)
      END
    `.as('averageAttendance')
    })
      .from(eventAttendances)
      .innerJoin(events, eq(eventAttendances.eventId, events.id));

    return Number(result[0]?.averageAttendance || 0);
  }

}

export const EventAttendanceRepository = new EventAttendanceRepositoryClass();
