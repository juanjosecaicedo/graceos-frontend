import { NewEvent, events } from "@/drizzle/schema";
import { EventRepository } from "@/repositories/eventRepository";
import { BaseService } from "@/lib/baseService";

class EventServiceClass extends BaseService<typeof EventRepository, NewEvent, any> {
  constructor() {
    super(EventRepository);
  }

  /**
   * Get event by name
   */
  async getByTitle(name: string) {
    return await (this.repository as any).findByTitle(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: events.title, type: 'search' as const },
      type: { field: events.title, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: events.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewEvent): Promise<NewEvent> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewEvent>): Promise<Partial<NewEvent>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const EventService = new EventServiceClass();
