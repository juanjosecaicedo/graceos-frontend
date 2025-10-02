import {NewNew, NewQR, news} from "@/drizzle/schema";
import { NewRepository } from "@/repositories/newRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import {eq, gte, sql} from "drizzle-orm";
import {AuditLogService} from "@/services/auditLogService";

class NewServiceClass extends BaseService<typeof NewRepository, NewNew, any> {
  constructor() {
    super(NewRepository);
  }

  /**
   * Get new by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: news.title, type: 'search' as const },
      category: { field: news.category, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      title: news.title,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: news.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewNew): Promise<NewNew> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewNew>): Promise<Partial<NewNew>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics() {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalResult] = await this.repository.db.select({total: sql<number>`COUNT(*)`}).from(news)
    const [publishedResult] = await this.repository.db
      .select({published: sql<number>`COUNT(*)`})
      .from(news)
      .where(eq(news.visibility, "publico"))

    const [thisMonthResult] = await this.repository.db
      .select({thisMonth: sql<number>`COUNT(*)`})
      .from(news)
      .where(gte(news.createdAt, firstDayOfMonth))

    const total = totalResult.total
    const published = publishedResult.published
    const thisMonth = thisMonthResult.thisMonth

    const percentagePublished = total > 0 ? Math.round((published / total) * 100) : 0
    return {
      total,
      published,
      thisMonth,
      percentagePublished
    }
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<NewNew & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "news",
          entityId: String(data.id),
          description: `Noticia creada: ${data.name ?? data.id}`,
          metadata: {payload: data},
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<NewNew & { id: number }> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "news",
          entityId: String(data),
          description: `Noticia actualizada: ${data[0].name ?? data.id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: "qrs",
          entityId: String(data.id),
          description: `Noticia eliminada: ${id}`,
          metadata: {payload: data},
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return data;
  }
}

export const NewService = new NewServiceClass();
