import {NewPaymentMethod, paymentMethods} from "@/drizzle/schema";
import { PaymentMethodRepository } from "@/repositories/paymentMethodRepository";
import {BaseService} from "@/services/baseService";

class PaymentMethodServiceClass extends BaseService<typeof PaymentMethodRepository, NewPaymentMethod, any> {
  constructor() {
    super(PaymentMethodRepository);
  }

  protected getEntityName(): string {
    return "MetodosDePago";
  }

  /**
   * Get paymentMethod by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: paymentMethods.name, type: 'search' as const },
      type: { field: paymentMethods.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: paymentMethods.name,
      createdAt: paymentMethods.createdAt,
      updatedAt: paymentMethods.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: paymentMethods.createdAt, direction: 'desc' as const };
  }
}

export const PaymentMethodService = new PaymentMethodServiceClass();
