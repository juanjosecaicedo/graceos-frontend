import { NewEventCollection, eventCollections, eventCollectionPayments, eventCollectionItems, eventCollectionSales } from "@/modules/event-collections/db-schema/event-collections";
import { eventCollectionMeta } from "@/modules/event-collections/db-schema/event-collection-meta";
import { BaseRepository, MetaConfig } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";
import { eq, sql } from "drizzle-orm";

class EventCollectionRepositoryClass extends BaseRepository<typeof eventCollections, NewEventCollection, any> {
  constructor() {
    const metaConfig: MetaConfig = {
      table: eventCollectionMeta,
      ownerField: eventCollectionMeta.eventCollectionId,
      nameField: eventCollectionMeta.name,
      valueField: eventCollectionMeta.value,
      visibleField: eventCollectionMeta.visible,
    };
    super(eventCollections, eventCollections.id, metaConfig);
  }

  /**
   * Find eventCollections by event ID
   */
  async findByEventId(eventId: number) {
    return this.db.select().from(eventCollections).where(eq(eventCollections.eventId, eventId));
  }

  // --- Payments ---
  async getPayments(eventCollectionId: number) {
    return this.db.select().from(eventCollectionPayments).where(eq(eventCollectionPayments.eventCollectionId, eventCollectionId));
  }

  async addPayment(data: typeof eventCollectionPayments.$inferInsert) {
    return this.db.insert(eventCollectionPayments).values(data);
  }

  // --- Items ---
  async getItems(eventCollectionId: number) {
    return this.db.select().from(eventCollectionItems).where(eq(eventCollectionItems.eventCollectionId, eventCollectionId));
  }

  async addItem(data: typeof eventCollectionItems.$inferInsert) {
    return this.db.insert(eventCollectionItems).values(data);
  }

  // --- Sales ---
  async getSales(eventCollectionId: number) {
    return this.db.select().from(eventCollectionSales).where(eq(eventCollectionSales.eventCollectionId, eventCollectionId));
  }

  async addSale(data: typeof eventCollectionSales.$inferInsert) {
    return this.db.insert(eventCollectionSales).values(data);
  }

  /**
   * Get financial summary for a eventCollection
   */
  async getSummary(eventCollectionId: number) {
    const paymentsResult = await this.db
      .select({ total: sql<string>`sum(amount)` })
      .from(eventCollectionPayments)
      .where(eq(eventCollectionPayments.eventCollectionId, eventCollectionId));
    
    const salesResult = await this.db
      .select({ total: sql<string>`sum(total_price)` })
      .from(eventCollectionSales)
      .where(eq(eventCollectionSales.eventCollectionId, eventCollectionId));

    return {
      totalPayments: Number(paymentsResult[0]?.total || 0),
      totalSales: Number(salesResult[0]?.total || 0),
    };
  }

  /**
   * Get all eventCollections with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const EventCollectionRepository = new EventCollectionRepositoryClass();
