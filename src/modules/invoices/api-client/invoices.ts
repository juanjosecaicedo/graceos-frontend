import { CrudApi } from "@/lib/api/CrudApi"
import type {
  InvoiceResource,
  InvoicesCollection,
  InvoiceFilters,
  CreateInvoiceBody,
  UpdateInvoiceBody,
} from "../types/invoices"

class Invoices extends CrudApi<
  { data: InvoiceResource },
  InvoicesCollection,
  InvoiceFilters,
  CreateInvoiceBody,
  UpdateInvoiceBody
> {
  constructor() {
    super("/api", "/invoices")
  }

  async sendToProvider(
    id: string,
    data: {
      provider?: "dataico" | "siigo"
      send_email?: boolean
      email_addresses?: string[]
    }
  ) {
    return this.request<{ message: string; data?: unknown }>(
      `${this.resourcePath}/${id}/send`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }
}

export const InvoicesApi = new Invoices()
