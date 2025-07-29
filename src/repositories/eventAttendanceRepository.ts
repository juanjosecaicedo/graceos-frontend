import { NewEventAttendance, eventAttendances } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class EventAttendanceRepositoryClass extends BaseRepository<typeof eventAttendances, NewEventAttendance, any> {
  constructor() {
    super(eventAttendances, eventAttendances.id);
  }


  /**
   * Get all eventAttendances with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {

    };

    const sortConfig = {
      createdAt: eventAttendances.createdAt,
      updatedAt: eventAttendances.updatedAt
    };

    const defaultSort = { field: eventAttendances.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const EventAttendanceRepository = new EventAttendanceRepositoryClass();
