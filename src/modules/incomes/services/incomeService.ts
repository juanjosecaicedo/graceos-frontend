import { NewIncome, incomes, incomeCategories, churchMeta } from "@/drizzle/schema";
import { IncomeRepository } from "@/modules/incomes/repositories/incomeRepository";
import { BaseService } from "@/services/baseService";
import { endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths } from "date-fns";
import { siigoClient } from "@/modules/invoices/services/siigoClient";
import { incomeToSiigo } from "@/modules/invoices/utils/invoiceMapper";
import { db } from "@/drizzle/db";
import { eq, and, or } from "drizzle-orm";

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

  public async getStatistics(churchIds?: number[] | undefined) {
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

      // Fetch church meta for voucher_document_id and cost_center_id
      const metaDocs = await db.select()
        .from(churchMeta)
        .where(and(
          eq(churchMeta.churchId, income.churchId),
          or(
            eq(churchMeta.name, 'siigo_voucher_document_id'),
            eq(churchMeta.name, 'siigo_cost_center_id')
          )
        ));

      const docMeta = metaDocs.find(m => m.name === 'siigo_voucher_document_id');
      const ccMeta = metaDocs.find(m => m.name === 'siigo_cost_center_id');

      const voucherDocumentId = docMeta?.value ? parseInt(docMeta.value) : undefined;
      const costCenterId = ccMeta?.value ? parseInt(ccMeta.value) : undefined;

      if (!voucherDocumentId || !siigoConfig?.payment_id) {
        return {
          success: false,
          message: "Configuración de Siigo incompleta para Ingresos. Por favor configure el Tipo de Documento de Ingreso y Método de Pago en la configuración de la iglesia."
        };
      }

      // Map to Siigo format
      // Incomes in Siigo are "Vouchers"
      const siigoRequest = incomeToSiigo(income, {
        documentId: voucherDocumentId,
        sellerId: siigoConfig.seller_id,
        costCenterId: costCenterId,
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
