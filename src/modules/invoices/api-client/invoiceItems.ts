import { CrudApi } from "@/lib/api/CrudApi";
import { InvoiceItems } from "../db-schema/invoiceItems";

interface InvoiceItemsResponse {
  data: InvoiceItems[];
}

interface CreateItemData {
  description: string;
  quantity: number;
  unitPrice: number;
  sku?: string;
  taxRate?: number;
  taxCategory?: string;
  discountRate?: number;
  measuringUnit?: string;
}

interface UpdateItemData extends CreateItemData { }

class InvoiceItemsApiClient {
  private baseUrl = "/api/invoices";

  /**
   * Get all items for an invoice
   */
  async getItems(invoiceId: number): Promise<InvoiceItemsResponse> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items`);
    if (!response.ok) {
      throw new Error("Failed to fetch invoice items");
    }
    return response.json();
  }

  /**
   * Create a new item
   */
  async createItem(invoiceId: number, data: CreateItemData): Promise<{ data: InvoiceItems }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create item");
    }

    return response.json();
  }

  /**
   * Update an item
   */
  async updateItem(
    invoiceId: number,
    itemId: number,
    data: UpdateItemData
  ): Promise<{ data: InvoiceItems }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items/${itemId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update item");
    }

    return response.json();
  }

  /**
   * Delete an item
   */
  async deleteItem(invoiceId: number, itemId: number): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items/${itemId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete item");
    }

    return response.json();
  }
}

export const InvoiceItemsApi = new InvoiceItemsApiClient();
export type { CreateItemData, UpdateItemData };
