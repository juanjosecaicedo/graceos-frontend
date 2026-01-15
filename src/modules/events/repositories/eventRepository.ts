import { NewEvent, events, members, attendance, churches, files } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { getTotalCount, SearchCriteriaBuilder, SortOptions } from "@/lib/searchCriteriaBuilder";
import { and, avg, count, eq, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { db } from "@/drizzle/db";
import { MySqlColumn } from "drizzle-orm/mysql-core";
import { PgColumn } from "drizzle-orm/pg-core";
import { getSignedDownloadUrl } from "@/lib/s3/client";

class EventRepositoryClass extends BaseRepository<typeof events, NewEvent, any> {
  constructor() {
    super(events, events.id);
  }

  /**
   * Get all events with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: MySqlColumn | PgColumn; type: 'search' | 'exact' | 'in' }>,
    sortOptions?: SortOptions
  ) {

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = { field: events.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Build the query

    let query = this.db.select({
      id: events.id,
      title: events.title,
      description: events.description,
      date: sql`DATE(${events.start})`,
      start: events.start,
      end: events.end,
      expectedAttendees: events.expectedAttendees,
      category: events.category,
      location: events.location,
      attendeesCount: sql<number>`COUNT(${attendance.id})`.as("attendeesCount"),
      percentage: sql<number>`ROUND((COUNT(${attendance.id}) / ${events.expectedAttendees}) * 100)`.as("percentage"),
      fileId: events.fileId,
      churchId: events.churchId,
      church: {
        name: churches.name,
        phone: churches.phone,
        address: churches.address,
      },
      file: {
        url: files.url,
        name: files.name,
        type: files.fileType,
        size: files.size,
      }
    }).from(events)
      .leftJoin(attendance, eq(events.id, attendance.eventId))
      .leftJoin(churches, eq(events.churchId, churches.id))
      .leftJoin(files, eq(events.fileId, files.id))
      .groupBy(
        events.id,
        events.title,
        sql`DATE(${events.start})`,
        events.expectedAttendees,
        events.category,
        churches.name,
        files.url
      )

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const rawData = await finalQuery;

    const data = await Promise.all(rawData.map(async (event) => {
      if (event.file && event.file.url) {
        const signedUrl = await getSignedDownloadUrl(event.file.url);
        if (signedUrl) {
          event.file.url = signedUrl;
        }
      }
      return event;
    }));

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }

    //return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  async getCompletedEvents(now: Date, churchIds: number[] | undefined) {
    const conditions = [
      lt(sql`DATE(${events.start})`, now)
    ];


    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const [completedEvents] = await this.db.select({
      total: count(events.id),
    }).from(this.table).where(
      and(...conditions)
    );
    return completedEvents;
  }

  async getUpcomingEventsThisWeek(weekStart: Date, weekEnd: Date, churchIds: number[] | undefined) {
    const conditions = [
      gte(sql`DATE(${events.start})`, weekStart),
      lte(sql`DATE(${events.start})`, weekEnd)
    ]


    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const [upcomingEventsThisWeek] = await this.db
      .select({ total: count() })
      .from(events)
      .where(
        and(...conditions)
      );

    return upcomingEventsThisWeek;
  }

  async getTotalAttendance(now: Date, churchIds: number[] | undefined) {
    const conditions = [
      lt(sql`DATE(${events.start})`, now)
    ];

    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const [totalAttendance] = await this.db
      .select({ total: count() })
      .from(attendance)
      .innerJoin(events, eq(events.id, attendance.eventId))
      .where(and(...conditions));

    return totalAttendance;
  }

  async getTotalCapacity(now: Date, churchIds: number[] | undefined) {
    const conditions = [
      lt(sql`DATE(${events.start})`, now)
    ];


    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const [totalCapacity] = await this.db
      .select({
        total: sql<number>`SUM(
        ${events.expectedAttendees}
        )`
      })
      .from(this.table)
      .where(and(...conditions));
    return totalCapacity;
  }

  async getEventsOfMonth(monthStart: Date, monthEnd: Date, churchIds: number[] | undefined) {
    const conditions = [
      gte(sql`DATE(${events.start})`, monthStart),
      lte(sql`DATE(${events.start})`, monthEnd)
    ]


    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const [eventsOfMonth] = await this.db
      .select({ total: count() })
      .from(events)
      .where(
        and(...conditions)
      );
    return eventsOfMonth
  }

  async getAttendanceSummary(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: events.title, type: 'search' as const },
      //date: {field: sql`DATE(${events.start})`, type: 'exact' as const},
    };

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = { field: events.createdAt, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = this.db.select({
      id: events.id,
      title: events.title,
      date: sql`DATE(${events.start})`,
      start: events.start,
      end: events.end,
      expectedAttendees: events.expectedAttendees,
      category: events.category,
      attendeesCount: sql<number>`COUNT(${attendance.id})`.as("attendeesCount"),
      percentage: sql<number>`ROUND((COUNT(${attendance.id}) / ${events.expectedAttendees}) * 100)`.as("percentage")
    }).from(events)
      .leftJoin(attendance, eq(events.id, attendance.eventId))
      .groupBy(
        events.id,
        events.title,
        sql`DATE(${events.start})`,
        events.expectedAttendees,
        events.category
      )

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }

  //Asistencia Promedio
  async getAverageAttendance(now: Date) {
    const result = await this.db.select({
      averageAttendance: avg(
        sql<number>`(SELECT COUNT(*)
                     FROM ${attendance} a
                     WHERE a.event_id = ${events.id})
                     AND ${sql`DATE(${events.start})`} >= ${now}`
      ).mapWith(Number)
    })
      .from(events)
      .where(lt(sql`DATE(${events.start})`, now))

    return result[0]?.averageAttendance || 0
  }

  async getEventsThisMonth(start: Date, end: Date) {
    const result = await db
      .select({
        eventsThisMonth: count()
      })
      .from(events)
      .where(
        and(
          gte(sql`DATE(${events.start})`, start),
          lte(sql`DATE(${events.start})`, end)
        )
      )

    return result[0]?.eventsThisMonth || 0
  }

  async getEventsByMonth(startOfTargetMonth: Date, endOfTargetMonth: Date) {
    const result = await db
      .select({
        eventsCount: count()
      })
      .from(events)
      .where(
        and(
          gte(sql`DATE(${events.start})`, startOfTargetMonth),
          lte(sql`DATE(${events.start})`, endOfTargetMonth)
        )
      )

    return result[0]?.eventsCount || 0
  }

  async getEventsByDateRange(startDate: Date, endDate: Date) {
    const result = await db
      .select({
        eventsCount: count()
      })
      .from(events)
      .where(
        and(
          gte(sql`DATE(${events.start})`, startDate),
          lte(sql`DATE(${events.start})`, endDate)
        )
      )

    return result[0]?.eventsCount || 0
  }

  async getActiveMembers() {
    const result = await db
      .select({
        activeMembers: count()
      })
      .from(members)
      .where(eq(members.status, 'activo'))

    return result[0]?.activeMembers || 0
  }


  async getTotalEventsCurrentMonth(churchIds: number[] | undefined) {
    const conditions = [
      sql`MONTH(${events.createdAt}) = MONTH(CURDATE()) AND YEAR(${events.createdAt}) = YEAR(CURDATE())`
    ];

    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds));
    }

    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(and(...conditions));

    return Number(result[0].count);
  }

  async getTotalEventsPreviousMonth(churchIds: number[] | undefined) {
    const conditions = [
      sql`MONTH(${events.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${events.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
    ]

    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(and(...conditions));

    return Number(result[0].count);
  }

  /**
   * Obtiene eventos por mes en un año específico
   * @param churchIds number[] | undefined
   * @param year - Año a consultar (default: año actual)
   */
  async getEventsByMonthChart(churchIds: number[] | undefined, year?: number): Promise<Array<{
    month: number;
    monthName: string;
    monthShort: string;
    events: number;
  }>> {
    const targetYear = year || new Date().getFullYear();
    const conditions = [
      sql`YEAR(${sql`DATE(${events.start})`}) = ${targetYear}`
    ];

    if (churchIds) {
      conditions.push(inArray(events.churchId, churchIds))
    }

    const result = await db.select({
      month: sql`MONTH(${sql`DATE(${events.start})`})`.as('month'),
      events: sql`COUNT(*)`.as('events')
    })
      .from(this.table)
      .where(and(...conditions))
      .groupBy(sql`MONTH(${sql`DATE(${events.start})`})`)
      .orderBy(sql`MONTH(${sql`DATE(${events.start})`})`);

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const monthShortNames = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];

    // Crear array completo de 12 meses con valores 0 para meses sin eventos
    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const existingData = result.find(item => Number(item.month) === month);

      return {
        month,
        monthName: monthNames[index],
        monthShort: monthShortNames[index],
        events: existingData ? Number(existingData.events) : 0
      };
    });

    return monthlyData;
  }

  /**
   * Obtiene datos específicos para gráfico de barras de eventos por mes
   * @param churchId
   * @param churchIds
   * @param year - Año a consultar (default: año actual)
   */
  async getEventsChartData(churchId: number | null, churchIds: number[], year?: number): Promise<{
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string;
      borderColor: string;
      borderWidth: number;
    }>;
    chartData: Array<{
      month: string;
      events: number;
    }>;
    summary: {
      totalEvents: number;
      averagePerMonth: number;
      mostActiveMonth: string;
      leastActiveMonth: string;
      year: number;
    };
  }> {
    const monthlyData = await this.getEventsByMonthChart(churchIds)

    // Filtrar solo meses con datos para el resumen
    const monthsWithData = monthlyData.filter(item => item.events > 0);

    // Calcular estadísticas
    const totalEvents = monthlyData.reduce((sum, item) => sum + item.events, 0);
    const averagePerMonth = totalEvents / 12;

    // Encontrar mes más activo y menos activo (solo entre los que tienen eventos)
    const mostActive = monthsWithData.reduce((max, item) =>
      item.events > max.events ? item : max, monthsWithData[0] || { monthName: 'N/A', events: 0 });

    const leastActive = monthsWithData.reduce((min, item) =>
      item.events < min.events ? item : min, monthsWithData[0] || { monthName: 'N/A', events: 0 });

    return {
      labels: monthlyData.map(item => item.monthShort),
      datasets: [{
        label: 'Eventos',
        data: monthlyData.map(item => item.events),
        backgroundColor: '#f97316', // Color naranja como en la imagen
        borderColor: '#ea580c',
        borderWidth: 1
      }],
      chartData: monthlyData.map(item => ({
        month: item.monthName,
        events: item.events
      })),
      summary: {
        totalEvents,
        averagePerMonth: Math.round(averagePerMonth * 10) / 10,
        mostActiveMonth: mostActive.monthName,
        leastActiveMonth: leastActive.monthName,
        year: year || new Date().getFullYear()
      }
    };
  }
}

export const EventRepository = new EventRepositoryClass();
