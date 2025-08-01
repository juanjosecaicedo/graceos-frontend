import { NewNew, news } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class NewRepositoryClass extends BaseRepository<typeof news, NewNew, any> {
  constructor() {
    super(news, news.id);
  }

  /**
   * Find new by name
   */
  async findByName(name: string) {
    return super.findBy(news.title, name, 1);
  }

  /**
   * Get all news with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: news.title, type: 'search' as const },
      type: { field: news.title, type: 'exact' as const }
    };

    const sortConfig = {
      name: news.title,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt
    };

    const defaultSort = { field: news.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const NewRepository = new NewRepositoryClass();
