import { news } from "@/modules/news/db-schema/news";
import { NewsRepository, NewNewsEntry } from "@/modules/news/repositories/newsRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import { eq, gte, sql } from "drizzle-orm";
import { NewsNotificationService } from "@/modules/news/services/newsNotificationService";

class NewsServiceClass extends BaseService<typeof NewsRepository, NewNewsEntry, any> {
  constructor() {
    super(NewsRepository);
  }

  protected getEntityName(): string {
    return "Noticias";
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

  public async getStatistics(churchId?: number) {
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const baseConditions = []
    if (churchId) {
      baseConditions.push(eq(news.churchId, churchId))
    }

    const { and } = await import("drizzle-orm")

    const totalResult = await this.repository.db
      .select({ total: sql<number>`COUNT(*)` })
      .from(news)
      .where(and(...baseConditions))

    const publishedResult = await this.repository.db
      .select({ published: sql<number>`COUNT(*)` })
      .from(news)
      .where(and(...baseConditions, eq(news.visibility, "publico")))

    const thisMonthResult = await this.repository.db
      .select({ thisMonth: sql<number>`COUNT(*)` })
      .from(news)
      .where(and(...baseConditions, gte(news.createdAt, firstDayOfMonth)))

    const total = totalResult[0]?.total ?? 0
    const published = publishedResult[0]?.published ?? 0
    const thisMonth = thisMonthResult[0]?.thisMonth ?? 0

    const percentagePublished = total > 0 ? Math.round((published / total) * 100) : 0
    return {
      total,
      published,
      thisMonth,
      percentagePublished
    }
  }

  protected async afterCreate(data: any, ctx?: ServiceContext): Promise<any> {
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
}

export const NewsService = new NewsServiceClass();
