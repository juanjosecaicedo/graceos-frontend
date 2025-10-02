import { NewPaymentMethod, paymentMethods } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class PaymentMethodRepositoryClass extends BaseRepository<typeof paymentMethods, NewPaymentMethod, any> {
  constructor() {
    super(paymentMethods, paymentMethods.id);
  }

  /**
   * Find paymentMethod by name
   */
  async findByName(name: string) {
    return super.findBy(paymentMethods.name, name, 1);
  }

  /**
   * Get all paymentMethods with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: paymentMethods.name, type: 'search' as const },
      type: { field: paymentMethods.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: paymentMethods.name,
      createdAt: paymentMethods.createdAt,
      updatedAt: paymentMethods.updatedAt
    };

    const defaultSort = { field: paymentMethods.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const PaymentMethodRepository = new PaymentMethodRepositoryClass();
