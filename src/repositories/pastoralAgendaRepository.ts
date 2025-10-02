import { NewPastoralAgenda, pastoralAgenda } from "@/drizzle/schema/pastoralagendas";
import { BaseRepository } from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {members, users} from "@/drizzle/schema";
import {eq, sql} from "drizzle-orm";
import {color, createdAt, updatedAt} from "@/drizzle/schemaHelpers";

class PastoralAgendaRepositoryClass extends BaseRepository<typeof pastoralAgenda, NewPastoralAgenda, any> {
  constructor() {
    super(pastoralAgenda, pastoralAgenda.id);
  }

  /**
   * Find pastoralAgenda by title
   */
  async findByTitle(title: string) {
    return super.findBy(pastoralAgenda.title, title, 1);
  }

  /**
   * Get all pastoral agenda items with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string, status?: string, priority?: string, date?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: pastoralAgenda.title, type: 'search' as const },
      type: { field: pastoralAgenda.type, type: 'exact' as const },
      status: { field: pastoralAgenda.status, type: 'exact' as const },
      priority: { field: pastoralAgenda.priority, type: 'exact' as const },
      date: { field: pastoralAgenda.date, type: 'exact' as const }
    };

    const sortConfig = {
      title: pastoralAgenda.title,
      date: pastoralAgenda.date,
      createdAt: pastoralAgenda.createdAt,
      updatedAt: pastoralAgenda.updatedAt
    };

    const defaultSort = { field: pastoralAgenda.date, direction: 'desc' as const };

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: this.table.id,
      title: this.table.title,
      type: this.table.type,
      person: this.table.person,
      location: this.table.location,
      priority: this.table.priority,
      date: this.table.date,
      time: this.table.time,
      notes: this.table.notes,
      pastorId: this.table.pastorId,
      status: this.table.status,
      isRecurring: this.table.isRecurring,
      sendReminder: this.table.sendReminder,
      privacy: this.table.privacy,
      pastor: {
        fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
        color: members.color,
        email: members.email,
      },
      color: this.table.color,
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,
    })
      .from(this.table)
      .leftJoin(members, eq(this.table.pastorId, members.id))

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }

    //return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const PastoralAgendaRepository = new PastoralAgendaRepositoryClass();
