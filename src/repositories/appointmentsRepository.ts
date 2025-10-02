import { appointments, NewAppointment } from "@/drizzle/schema/appointments"
import { BaseRepository } from "@/repositories/baseRepository"
import { db } from "@/drizzle/db"
import { members } from "@/drizzle/schema"
import { eq, sql } from "drizzle-orm"

class AppointmentsRepositoryClass extends BaseRepository<typeof appointments, NewAppointment, any> {
  public db = db
  constructor() {
    super(appointments, appointments.id)
  }

  async findByTitle(title: string) {
    return super.findBy(appointments.title, title, 1)
  }

  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string; type?: string; status?: string; priority?: string; date?: string } = {},
    sortOptions?: any
  ) {
    const { SearchCriteriaBuilder, getTotalCount } = await import("@/lib/searchCriteriaBuilder")

    const filterConfig = {
      search: { field: appointments.title, type: 'search' as const },
      type: { field: appointments.type, type: 'exact' as const },
      status: { field: appointments.status, type: 'exact' as const },
      priority: { field: appointments.priority, type: 'exact' as const },
      date: { field: appointments.date, type: 'exact' as const },
    }

    const sortConfig = {
      title: appointments.title,
      date: appointments.date,
      createdAt: appointments.createdAt,
      updatedAt: appointments.updatedAt,
    }

    const defaultSort = { field: appointments.date, direction: 'desc' as const }

    const criteria = SearchCriteriaBuilder.create(
      { page, perPage },
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    )

    let query = db
      .select({
        id: appointments.id,
        title: appointments.title,
        type: appointments.type,
        person: appointments.person,
        location: appointments.location,
        priority: appointments.priority,
        date: appointments.date,
        time: appointments.time,
        notes: appointments.notes,
        memberId: appointments.memberId,
        pastorId: appointments.pastorId,
        status: appointments.status,
        isRecurring: appointments.isRecurring,
        sendReminder: appointments.sendReminder,
        privacy: appointments.privacy,
        channel: appointments.channel,
        meetingLink: appointments.meetingLink,
        reminderAt: appointments.reminderAt,
        pastor: {
          fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
          color: members.color,
          email: members.email,
        },
        member: {
          fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
          email: members.email,
        },
        color: appointments.color,
        createdAt: appointments.createdAt,
        updatedAt: appointments.updatedAt,
      })
      .from(appointments)
      .leftJoin(members, eq(appointments.pastorId, members.id))

    if (criteria.where) {
      query = query.where(criteria.where) as any
    }

    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any
    }

    const finalQuery = query.limit(criteria.limit).offset(criteria.offset)
    const data = await finalQuery
    const total = await getTotalCount(db, appointments, criteria.where)

    return { data, total, page, perPage }
  }

  async findWithRelations(id: number) {
    const result = await db
      .select({
        id: appointments.id,
        title: appointments.title,
        date: appointments.date,
        time: appointments.time,
        location: appointments.location,
        type: appointments.type,
        priority: appointments.priority,
        notes: appointments.notes,
        memberId: appointments.memberId,
        pastorId: appointments.pastorId,
        status: appointments.status,
        pastor: {
          fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
          email: members.email,
        },
      })
      .from(appointments)
      .leftJoin(members, eq(appointments.pastorId, members.id))
      .where(eq(appointments.id, id))
      .limit(1)

    return result[0]
  }
}

export const AppointmentsRepository = new AppointmentsRepositoryClass()
