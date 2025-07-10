import { NewEvent, events } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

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
      search: { field: events.title, type: 'search' as const },
      type: { field: events.title, type: 'exact' as const }
    };

    const sortConfig = {
      title: events.title,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt
    };

    const defaultSort = { field: events.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const EventRepository = new EventRepositoryClass();
