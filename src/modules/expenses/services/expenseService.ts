import { NewExpense, expenses, churchMeta } from "@/drizzle/schema";
import { ExpenseRepository } from "@/modules/expenses/repositories/expenseRepository";
import { BaseService } from "@/services/baseService";
import { endOfMonth, startOfMonth, startOfWeek, startOfYear, subMonths } from "date-fns";
import { siigoClient } from "@/modules/invoices/services/siigoClient";
import { invoiceToSiigoPurchase } from "@/modules/invoices/utils/invoiceMapper";
import { db } from "@/drizzle/db";
import { eq, and } from "drizzle-orm";

class ExpenseServiceClass extends BaseService<typeof ExpenseRepository, NewExpense, any> {
  constructor() {
    super(ExpenseRepository);
  }

  /**
   * Get expense by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: expenses.name, type: 'search' as const },
      type: { field: expenses.name, type: 'exact' as const },
      churchId: { field: expenses.churchId, type: 'exact' as const },
      churchIds: { field: expenses.churchId, type: 'in' as const },
      excludeIds: { field: expenses.id, type: 'notIn' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: expenses.name,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: expenses.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewExpense): Promise<NewExpense> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewExpense>): Promise<Partial<NewExpense>> {
    // Add any pre-processing logic here
    return data;
  }

  async getStatistics(churchIds?: number[] | undefined) {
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
      totalLastMonth
    ] = await Promise.all([
      this.repository.sumAmountBetween(weekStart, now, churchIds),
      this.repository.sumAmountBetween(monthStart, now, churchIds),
      this.repository.sumAmountBetween(yearStart, now, churchIds),
      this.repository.sumAmountBetween(lastMonthStart, lastMonthEnd, churchIds),
    ]);


    return {
      totalWeek: totalWeek.totalAmount || 0,
      totalMonth: totalMonth.totalAmount || 0,
      totalYear: totalYear.totalAmount || 0,
      currentMonth: totalMonth.totalAmount || 0,
      lastMonth: totalLastMonth.totalAmount || 0,
      vsPreviousMonth: totalLastMonth.totalAmount > 0 ? (totalMonth.totalCount - totalLastMonth.totalAmount) / totalLastMonth.totalAmount : 0,
    };
  }

  /**
   * Send expense to Siigo
   */
  async sendToSiigo(expenseId: number): Promise<{ success: boolean; message?: string; data?: any }> {
    try {
      // Get expense
      const results = await this.findBy(expenses.id, expenseId);
      if (!results || results.length === 0) {
        return { success: false, message: "Expense not found" };
      }
      const expense = results[0];

      // Initialize Siigo client
      await siigoClient.initialize();
      const isConfigured = await siigoClient.isConfigured();

      if (!isConfigured) {
        return { success: false, message: "Siigo not configured" };
      }

      // Get Siigo configuration
      const siigoConfig = siigoClient.getConfig();

      // Map to Siigo format
      // Expenses in Siigo are "Purchases"
      // We'll create a single item from the expense
      const item = {
        description: expense.name,
        quantity: 1,
        unitPrice: Number(expense.amount),
        total: Number(expense.amount),
        sku: siigoConfig?.purchase_product_code || siigoConfig?.product_code || "GASTO001",
      };

      // Fetch church meta for cost_center_id
      const metaDoc = await db.select()
        .from(churchMeta)
        .where(and(
          eq(churchMeta.churchId, expense.churchId),
          eq(churchMeta.name, 'siigo_cost_center_id')
        ))
        .limit(1);

      const costCenterId = metaDoc.length > 0 && metaDoc[0].value ? parseInt(metaDoc[0].value) : undefined;

      if (!siigoConfig?.purchase_document_id || (!siigoConfig?.purchase_payment_id && !siigoConfig?.payment_id)) {
        return {
          success: false,
          message: "Configuración de Siigo incompleta para Gastos. Por favor configure el Tipo de Documento de Gasto y Método de Pago en Ajustes > Finanzas."
        };
      }


      const siigoRequest = await invoiceToSiigoPurchase(
        {
          issueDate: expense.date ? new Date(expense.date).toISOString() : new Date().toISOString(),
          customerIdentification: (expense as any).supplier?.document || (expense as any).supplier?.documentNumber || (expense as any).supplierIdentification || "0",
          notes: expense.notes,
        },
        [item as any],
        {
          documentId: siigoConfig.purchase_document_id,
          sellerId: siigoConfig.purchase_seller_id || siigoConfig.seller_id,
          costCenterId: costCenterId,
          paymentId: siigoConfig.purchase_payment_id || siigoConfig.payment_id,
          taxId: siigoConfig.purchase_tax_id || siigoConfig.tax_id,
        }
      );

      // Send to Siigo
      const response = await siigoClient.createPurchase(siigoRequest);

      if (response.id) {
        return {
          success: true,
          message: "Expense sent to Siigo successfully",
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
      console.error("Error sending expense to Siigo:", error);
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

export const ExpenseService = new ExpenseServiceClass();
