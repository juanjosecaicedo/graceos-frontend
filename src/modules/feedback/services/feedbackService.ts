import { NewFeedback, feedbacks } from "@/modules/feedback/db-schema/feedbacks";
import { FeedbackRepository } from "@/modules/feedback/repositories/feedbackRepository";
import { BaseService } from "@/services/baseService";

class FeedbackServiceClass extends BaseService<typeof FeedbackRepository, NewFeedback, any> {
  constructor() {
    super(FeedbackRepository);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      type: { field: feedbacks.type, type: 'exact' as const },
      status: { field: feedbacks.status, type: 'exact' as const },
      userId: { field: feedbacks.userId, type: 'exact' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      type: feedbacks.type,
      status: feedbacks.status,
      createdAt: feedbacks.createdAt,
      updatedAt: feedbacks.updatedAt,
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: feedbacks.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewFeedback): Promise<NewFeedback> {
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewFeedback>): Promise<Partial<NewFeedback>> {
    return data;
  }
}

export const FeedbackService = new FeedbackServiceClass();
