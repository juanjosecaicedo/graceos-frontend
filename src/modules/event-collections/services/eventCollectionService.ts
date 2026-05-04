import { NewEventCollection, eventCollections } from "@/modules/event-collections/db-schema/event-collections";
import { EventCollectionRepository } from "@/modules/event-collections/repositories/eventCollectionRepository";
import { BaseService } from "@/services/baseService";

class EventCollectionServiceClass extends BaseService<typeof EventCollectionRepository, NewEventCollection, any> {
  constructor() {
    super(EventCollectionRepository);
  }

  /**
   * Get eventCollections by event ID
   */
  async getByEventId(eventId: number) {
    return await this.repository.findByEventId(eventId);
  }

  /**
   * Get all financial data for a specific eventCollection
   */
  async getFinancialData(eventCollectionId: number) {
    const [payments, items, sales, summary] = await Promise.all([
      this.repository.getPayments(eventCollectionId),
      this.repository.getItems(eventCollectionId),
      this.repository.getSales(eventCollectionId),
      this.repository.getSummary(eventCollectionId),
    ]);

    return { payments, items, sales, summary };
  }

  /**
   * Add a payment record
   */
  async recordPayment(data: any) {
    return await this.repository.addPayment(data);
  }

  /**
   * Add a product/item for sale
   */
  async createItem(data: any) {
    return await this.repository.addItem(data);
  }

  /**
   * Record a sale of an item
   */
  async recordSale(data: any) {
    // Here we could add logic to decrement stock
    return await this.repository.addSale(data);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: eventCollections.title, type: 'search' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      title: eventCollections.title,
      totalAmount: eventCollections.totalAmount,
      createdAt: eventCollections.createdAt,
      updatedAt: eventCollections.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: eventCollections.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewEventCollection): Promise<NewEventCollection> {
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewEventCollection>): Promise<Partial<NewEventCollection>> {
    return data;
  }
}

export const EventCollectionService = new EventCollectionServiceClass();
