import type {
  InvoiceItemsCollection,
  InvoiceItemResource,
  CreateInvoiceItemBody,
  UpdateInvoiceItemBody,
} from "../types/invoices"

class InvoiceItemsApiClient {
  private baseUrl = "/api/invoices"

  async getItems(invoiceId: number): Promise<InvoiceItemsCollection> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items`)
    if (!response.ok) throw new Error("Failed to fetch invoice items")
    return response.json()
  }

  async createItem(
    invoiceId: number,
    data: CreateInvoiceItemBody
  ): Promise<{ data: InvoiceItemResource }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Failed to create item")
    }
    return response.json()
  }

  async updateItem(
    invoiceId: number,
    itemId: number,
    data: UpdateInvoiceItemBody
  ): Promise<{ data: InvoiceItemResource }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Failed to update item")
    }
    return response.json()
  }

  async deleteItem(invoiceId: number, itemId: number): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/${invoiceId}/items/${itemId}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Failed to delete item")
    }
    return response.json()
  }
}

export const InvoiceItemsApi = new InvoiceItemsApiClient()
