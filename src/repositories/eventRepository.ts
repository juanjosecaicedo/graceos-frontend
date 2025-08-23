import {NewEvent, events, eventAttendances, members} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {and, avg, count, eq, gte, lt, lte, sql} from "drizzle-orm";
import {db} from "@/drizzle/db";

class EventRepositoryClass extends BaseRepository<typeof events, NewEvent, any> {
  constructor() {
    super(events, events.id);
  }

  /**
   * Find event by name
   */
  async findByTitle(title: string) {
    return super.findBy(events.title, title, 1);
  }

  /**
   * Get all events with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: events.title, type: 'search' as const},
      date: {field: events.date, type: 'exact' as const},
      churchId: {field: events.churchId, type: 'exact' as const},
    };

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = {field: events.createdAt, direction: 'desc' as const};

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  async getCompletedEvents(now: Date, churchId: number|null) {
    const conditions = [
      lt(events.date, now)
    ];

    if (churchId) {
      conditions.push(eq(events.churchId, churchId))
    }

    const [completedEvents] = await this.db.select({
      total: count(events.id),
    }).from(this.table).where(
      and(...conditions)
    );
    return completedEvents;
  }

  async getUpcomingEventsThisWeek(weekStart: Date, weekEnd: Date, churchId: number|null) {
    const conditions = [
      gte(events.date, weekStart),
      lte(events.date, weekEnd)
    ]

    if (churchId) {
      conditions.push(eq(events.churchId, churchId))
    }

    const [upcomingEventsThisWeek] = await this.db
      .select({total: count()})
      .from(events)
      .where(
        and(...conditions)
      );

    return upcomingEventsThisWeek;
  }

  async getTotalAttendance(now: Date, churchId: number|null) {
    const conditions = [
      lt(events.date, now)
    ];

    if (churchId) {
      conditions.push(eq(events.churchId, churchId))
    }

    const [totalAttendance] = await this.db
      .select({total: count()})
      .from(eventAttendances)
      .innerJoin(events, eq(events.id, eventAttendances.eventId))
      .where(and(...conditions));

    return totalAttendance;
  }

  async getTotalCapacity(now: Date, churchId: number|null) {
    const conditions = [
      lt(events.date, now)
    ];
    if (churchId) {
      conditions.push(eq(events.churchId, churchId))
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

  async getEventsOfMonth(monthStart: Date, monthEnd: Date, churchId: number|null) {
    const conditions = [
      gte(this.table.date, monthStart),
      lte(this.table.date, monthEnd)
    ]

    if (churchId) {
      conditions.push(eq(events.churchId, churchId));
    }

    const [eventsOfMonth] = await this.db
      .select({total: count()})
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
      search: {field: events.title, type: 'search' as const},
      date: {field: events.date, type: 'exact' as const},
    };

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = {field: events.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = this.db.select({
      id: events.id,
      title: events.title,
      date: events.date,
      expectedAttendees: events.expectedAttendees,
      category: events.category,
      attendeesCount: sql<number>`COUNT(${eventAttendances.id})`.as("attendeesCount"),
      percentage: sql<number>`ROUND((COUNT(${eventAttendances.id}) / ${events.expectedAttendees}) * 100)`.as("percentage")
   }).from(events)
      .leftJoin(eventAttendances, eq(events.id, eventAttendances.eventId))
      .groupBy(
        events.id,
        events.title,
        events.date,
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
                     FROM ${eventAttendances} a
                     WHERE a.event_id = ${events.id})
                     AND ${events.date} >= ${now}`
      ).mapWith(Number)
    })
      .from(events)
      .where(lt(events.date, now))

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
          gte(events.date, start),
          lte(events.date, end)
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
          gte(events.date, startOfTargetMonth),
          lte(events.date, endOfTargetMonth)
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
          gte(events.date, startDate),
          lte(events.date, endDate)
        )
      )

    return result[0]?.eventsCount || 0
  }

  async  getActiveMembers() {
    const result = await db
      .select({
        activeMembers: count()
      })
      .from(members)
      .where(eq(members.status, 'activo'))

    return result[0]?.activeMembers || 0
  }


  async getTotalEventsCurrentMonth(churchId: null| number){
    const conditions = [
      sql`MONTH(${events.createdAt}) = MONTH(CURDATE()) AND YEAR(${events.createdAt}) = YEAR(CURDATE())`
    ];

    if (churchId !== null) {
      conditions.push(eq(events.churchId, churchId));
    }

    const result = await db.select({
      count: sql`COUNT(*)`.as('count')
    })
      .from(this.table)
      .where(and(...conditions));

    return Number(result[0].count);
  }

  async getTotalEventsPreviousMonth(churchId: null| number){
    const conditions = [
      sql`MONTH(${events.createdAt}) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(${events.createdAt}) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))`
    ]
    if (churchId) {
      conditions.push(eq(events.churchId, churchId))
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
   * @param churchId
   * @param year - Año a consultar (default: año actual)
   */
  async getEventsByMonthChart(churchId: number | null, year?: number): Promise<Array<{
    month: number;
    monthName: string;
    monthShort: string;
    events: number;
  }>> {
    const targetYear = year || new Date().getFullYear();
    const conditions = [
      sql`YEAR(${events.date}) = ${targetYear}`
    ];
    if (churchId) {
      conditions.push(eq(events.churchId, churchId));
    }

    const result = await db.select({
      month: sql`MONTH(${events.date})`.as('month'),
      events: sql`COUNT(*)`.as('events')
    })
      .from(this.table)
      .where(and(...conditions))
      .groupBy(sql`MONTH(${events.date})`)
      .orderBy(sql`MONTH(${events.date})`);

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
   * @param year - Año a consultar (default: año actual)
   */
  async getEventsChartData(churchId: number | null, year?: number): Promise<{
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
    const monthlyData = await this.getEventsByMonthChart(churchId)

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
