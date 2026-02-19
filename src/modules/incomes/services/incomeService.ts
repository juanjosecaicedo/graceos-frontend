import { NewIncome, incomes, incomeCategories } from "@/drizzle/schema";
import { IncomeRepository } from "@/modules/incomes/repositories/incomeRepository";
import { BaseService } from "@/services/baseService";
import { endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths } from "date-fns";
import { siigoClient } from "@/modules/invoices/services/siigoClient";
import { incomeToSiigo } from "@/modules/invoices/utils/invoiceMapper";

class IncomeServiceClass extends BaseService<typeof IncomeRepository, NewIncome, any> {
  constructor() {
    super(IncomeRepository);
  }

  /**
   * Get income by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: incomes.name, type: 'search' as const },
      churchId: { field: incomes.churchId, type: 'exact' as const },
      churchIds: { field: incomes.churchId, type: 'in' as const },
      excludeIds: { field: incomes.id, type: 'notIn' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: incomes.name,
      createdAt: incomes.createdAt,
      updatedAt: incomes.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: incomes.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewIncome): Promise<NewIncome> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewIncome>): Promise<Partial<NewIncome>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics(churchIds: number[] | undefined) {
    const now = new Date();

    const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // lunes
    const monthStart = startOfMonth(now);
    const yearStart = startOfYear(now);

    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const [
      totalWeek,
      totalMonth,
      totalYear,
      totalLastMonth,
      totalIncomesCurrentMonth,
      totalIncomesPreviousMonth
    ] = await Promise.all([
      this.repository.sumAmountBetween(weekStart, now, churchIds),
      this.repository.sumAmountBetween(monthStart, now, churchIds),
      this.repository.sumAmountBetween(yearStart, now, churchIds),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd, churchIds),
      this.repository.getTotalIncomesCurrentMonth(churchIds),
      this.repository.getTotalIncomesPreviousMonth(churchIds),
    ]);

    let growthPercentage = 0;

    if (totalIncomesPreviousMonth === 0) {
      growthPercentage = totalIncomesCurrentMonth > 0 ? 100 : 0;
    } else {
      growthPercentage = ((totalIncomesCurrentMonth - totalIncomesPreviousMonth) / totalIncomesPreviousMonth) * 100;
    }

    return {
      totalWeek: totalWeek.totalAmount || 0,
      totalMonth: totalMonth.totalAmount || 0,
      totalYear: totalYear.totalAmount || 0,
      currentMonth: totalMonth.totalAmount || 0,
      lastMonth: totalLastMonth.totalAmount || 0,
      totalIncomesCurrentMonth,
      totalIncomesPreviousMonth,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      vsPreviousMonth: totalLastMonth.totalAmount > 0 ? (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : 0,
    };
  }

  /**
   * Send income to Siigo
   */
  async sendToSiigo(incomeId: number): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      // Get income
      const results = await this.findBy(incomes.id, incomeId);
      if (!results || results.length === 0) {
        return { success: false, message: "Income not found" };
      }
      const income = results[0];

      // Initialize Siigo client
      await siigoClient.initialize();
      const isConfigured = await siigoClient.isConfigured();

      if (!isConfigured) {
        return { success: false, message: "Siigo not configured" };
      }

      // Get Siigo configuration
      const siigoConfig = siigoClient.getConfig();

      if (!siigoConfig?.voucher_document_id || !siigoConfig?.payment_id) {
        return {
          success: false,
          message: "Configuración de Siigo incompleta para Ingresos. Por favor configure el Tipo de Documento de Ingreso y Método de Pago en Ajustes > Finanzas."
        };
      }

      // Map to Siigo format
      // Incomes in Siigo are "Vouchers"
      const siigoRequest = incomeToSiigo(income, {
        documentId: siigoConfig.voucher_document_id,
        sellerId: siigoConfig.seller_id,
        paymentId: siigoConfig.payment_id,
        taxId: siigoConfig.tax_id,
      });

      // Send to Siigo
      const response = await siigoClient.createVoucher(siigoRequest);

      if (response.id) {
        return {
          success: true,
          message: "Income sent to Siigo successfully",
          data: response
        };
      } else {
        const errorMessage = response.Errors?.[0]?.Message || response.message || "Unknown error from Siigo";
        return {
          success: false,
          message: errorMessage,
          data: response.Errors
        };
      }
    } catch (error) {
      console.error("Error sending income to Siigo:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

}

export const IncomeService = new IncomeServiceClass();
