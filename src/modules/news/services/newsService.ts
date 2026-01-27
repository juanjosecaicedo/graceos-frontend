import { news } from "@/modules/news/db-schema/news";
import { NewsRepository, NewNewsEntry } from "@/modules/news/repositories/newsRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { eq, gte, sql } from "drizzle-orm";
import { AuditLogService } from "@/services/auditLogService";
import { NewsNotificationService } from "@/modules/news/services/newsNotificationService";

class NewsServiceClass extends BaseService<typeof NewsRepository, NewNewsEntry, any> {
  private ENTITY = "news";

  constructor() {
    super(NewsRepository);
  }

  /**
   * Get news by title
   */
  async getByTitle(title: string) {
    return await this.repository.findByTitle(title);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: news.title, type: 'search' as const },
      category: { field: news.category, type: 'exact' as const },
      churchId: { field: news.churchId, type: 'exact' as const }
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
  protected async beforeCreate(data: NewNewsEntry): Promise<NewNewsEntry> {
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewNewsEntry>): Promise<Partial<NewNewsEntry>> {
    return data;
  }

  public async getStatistics(churchId?: number) {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const totalQuery = this.repository.db.select({ total: sql<number>`COUNT(*)` }).from(news)
    const publishedQuery = this.repository.db
      .select({ published: sql<number>`COUNT(*)` })
      .from(news)
      .where(eq(news.visibility, "publico"))

    const thisMonthQuery = this.repository.db
      .select({ thisMonth: sql<number>`COUNT(*)` })
      .from(news)
      .where(gte(news.createdAt, firstDayOfMonth))

    if (churchId) {
      (totalQuery as any).where(eq(news.churchId, churchId));
      (publishedQuery as any).where(sql`${publishedQuery.config.where} AND ${eq(news.churchId, churchId)}`);
      (thisMonthQuery as any).where(sql`${thisMonthQuery.config.where} AND ${eq(news.churchId, churchId)}`);
    }

    const [totalResult] = await totalQuery;
    const [publishedResult] = await publishedQuery;
    const [thisMonthResult] = await thisMonthQuery;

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

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: this.ENTITY,
          entityId: String(data.id),
          description: `Noticia creada: ${data.title ?? data.id}`,
          metadata: { payload: data },
          success: true,
          userId: ctx.userId,
        })
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }

    // Send news notifications
    if (data.notificationRecipients) {
      console.log('Sending news notifications...', data);
      try {
        const result = await NewsNotificationService.sendNewsNotifications(data);
        console.log('News notifications sent:', result);
      } catch (e) {
        console.error('Failed to send news notifications:', e);
      }
    }

    return data;
  }

  protected async afterUpdate(id: number, data: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Noticia actualizada: ${data.title ?? id}`,
          metadata: { payload: data },
          userId: ctx.userId,
          success: true,
        })
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return data;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: this.ENTITY,
          entityId: String(id),
          description: `Noticia eliminada: ${id}`,
          metadata: { result },
          userId: ctx.userId,
          success: true,
        })
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return result;
  }
}

export const NewsService = new NewsServiceClass();
