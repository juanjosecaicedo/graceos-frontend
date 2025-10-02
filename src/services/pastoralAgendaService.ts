import { NewPastoralAgenda, pastoralAgenda } from "@/drizzle/schema/pastoralagendas";
import { PastoralAgendaRepository } from "@/repositories/pastoralAgendaRepository";
import { BaseService } from "@/services/baseService";
import {eq, gte, sql} from "drizzle-orm";

class PastoralAgendaServiceClass extends BaseService<typeof PastoralAgendaRepository, NewPastoralAgenda, any> {
  constructor() {
    super(PastoralAgendaRepository);
  }

  /**
   * Get appointment by title
   */
  async getByTitle(title: string) {
    return await (this.repository as any).findByTitle(title);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: pastoralAgenda.title, type: 'search' as const },
      type: { field: pastoralAgenda.type, type: 'exact' as const },
      status: { field: pastoralAgenda.status, type: 'exact' as const },
      priority: { field: pastoralAgenda.priority, type: 'exact' as const },
      date: { field: pastoralAgenda.date, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      title: pastoralAgenda.title,
      date: pastoralAgenda.date,
      createdAt: pastoralAgenda.createdAt,
      updatedAt: pastoralAgenda.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: pastoralAgenda.date, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewPastoralAgenda): Promise<NewPastoralAgenda> {
    // Set default values if not provided
    return {
      ...data,
      status: data.status || "Programada",
      isRecurring: data.isRecurring || false,
      sendReminder: data.sendReminder || false,
      privacy: data.privacy || "Privada",
      color: data.color || "#2D9CDB"
    };
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewPastoralAgenda>): Promise<Partial<NewPastoralAgenda>> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Get statistics for pastoral agenda
   */
  public async getStatistics() {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalResult] = await this.repository.db.select({total: sql<number>`COUNT(*)`}).from(pastoralAgenda)
    const [scheduledResult] = await this.repository.db
      .select({scheduled: sql<number>`COUNT(*)`})
      .from(pastoralAgenda)
      .where(eq(pastoralAgenda.status, "programada"))

    const [completedResult] = await this.repository.db
      .select({completed: sql<number>`COUNT(*)`})
      .from(pastoralAgenda)
      .where(eq(pastoralAgenda.status, "completada"))

    const [thisMonthResult] = await this.repository.db
      .select({thisMonth: sql<number>`COUNT(*)`})
      .from(pastoralAgenda)
      .where(gte(pastoralAgenda.createdAt, firstDayOfMonth))

    const total = totalResult.total
    const scheduled = scheduledResult.scheduled
    const completed = completedResult.completed
    const thisMonth = thisMonthResult.thisMonth

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return {
      total,
      scheduled,
      completed,
      thisMonth,
      completionRate
    }
  }

  /**
   * Get appointments by date range
   */
  public async getByDateRange(startDate: Date, endDate: Date) {
    return await this.repository.db
      .select()
      .from(pastoralAgenda)
      .where(
        sql`${pastoralAgenda.date} >= ${startDate} AND ${pastoralAgenda.date} <= ${endDate}`
      )
      .orderBy(pastoralAgenda.date);
  }

  /**
   * Get upcoming appointments
   */
  public async getUpcoming(limit: number = 10) {
    const now = new Date()
    return await this.repository.db
      .select()
      .from(pastoralAgenda)
      .where(
        sql`${pastoralAgenda.date} >= ${now} AND ${pastoralAgenda.status} = 'Programada'`
      )
      .orderBy(pastoralAgenda.date)
      .limit(limit);
  }
}

export const PastoralAgendaService = new PastoralAgendaServiceClass();