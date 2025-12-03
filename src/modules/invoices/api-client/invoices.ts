import { CrudApi } from "@/lib/api/CrudApi";
import { InvoicesRoot, Invoice, CreateData, UpdateData, Filters } from "../types/invoices";

class Invoices extends CrudApi<{ data: Invoice }, InvoicesRoot, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/invoices')
  }

  /**
   * Generate invoice from expense
   */
  async generateFromExpense(data: {
    expenseId: number;
    churchId?: number;
    applyRules?: boolean;
    sendImmediately?: boolean;
  }) {
    return this.request<{ data: Invoice; message?: string }>(`${this.resourcePath}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Send invoice to provider
   */
  async sendToProvider(id: number, data: {
    provider?: 'dataico' | 'siigo';
    sendEmail?: boolean;
    emailAddresses?: string[];
  }) {
    return this.request<{ message: string; data?: any }>(`${this.resourcePath}/${id}/send`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const InvoicesApi = new Invoices()
