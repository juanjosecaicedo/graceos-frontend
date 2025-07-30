import {NewEvent, events, eventAttendances} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {and, count, eq, gte, lt, lte, sql} from "drizzle-orm";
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
    };

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = {field: events.createdAt, direction: 'desc' as const};

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  async getCompletedEvents(now: Date) {
    const [completedEvents] = await this.db.select({
      total: count(events.id),
    }).from(this.table).where(
      lt(events.date, now)
    );
    return completedEvents;
  }

  async getUpcomingEventsThisWeek(weekStart: Date, weekEnd: Date) {
    const [upcomingEventsThisWeek] = await this.db
      .select({total: count()})
      .from(events)
      .where(
        and(
          gte(events.date, weekStart),
          lte(events.date, weekEnd)
        )
      );

    return upcomingEventsThisWeek;
  }

  async getTotalAttendance(now: Date) {
    const [totalAttendance] = await this.db
      .select({total: count()})
      .from(eventAttendances)
      .innerJoin(events, eq(events.id, eventAttendances.eventId))
      .where(lt(events.date, now));

    return totalAttendance;
  }

  async getTotalCapacity(now: Date) {
    const [totalCapacity] = await this.db
      .select({
        total: sql<number>`SUM(
        ${events.maxAttendees}
        )`
      })
      .from(this.table)
      .where(lt(events.date, now));
    return totalCapacity;
  }

  async getEventsOfMonth(monthStart: Date, monthEnd: Date) {
    const [eventsOfMonth] = await this.db
      .select({total: count()})
      .from(events)
      .where(
        and(
          gte(this.table.date, monthStart),
          lte(this.table.date, monthEnd)
        )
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
      maxAttendees: events.maxAttendees,
      category: events.category,
      attendeesCount: sql<number>`COUNT(${eventAttendances.id})`.as("attendeesCount"),
      percentage: sql<number>`ROUND((COUNT(${eventAttendances.id}) / ${events.maxAttendees}) * 100)`.as("percentage")
   }).from(events)
      .leftJoin(eventAttendances, eq(events.id, eventAttendances.eventId))
      .groupBy(
        events.id,
        events.title,
        events.date,
        events.maxAttendees,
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
}

export const EventRepository = new EventRepositoryClass();
