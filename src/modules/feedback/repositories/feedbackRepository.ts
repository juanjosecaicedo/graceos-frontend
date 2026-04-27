import { NewFeedback, feedbacks } from "@/modules/feedback/db-schema/feedbacks";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class FeedbackRepositoryClass extends BaseRepository<typeof feedbacks, NewFeedback, any> {
  constructor() {
    super(feedbacks, feedbacks.id);
  }

  /**
   * Get all feedbacks with filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { type?: string; status?: string; userId?: number } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' | 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const FeedbackRepository = new FeedbackRepositoryClass();
