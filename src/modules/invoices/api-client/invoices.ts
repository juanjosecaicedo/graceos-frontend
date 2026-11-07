import { CrudApi } from "@/lib/api/CrudApi"
import type {
  InvoiceResource,
  InvoicesCollection,
  InvoiceFilters,
  CreateInvoiceBody,
  UpdateInvoiceBody,
} from "../types/invoices"

export interface SendInvoiceToProviderPayload {
  type?: string
  provider?: "dataico" | "siigo"
  mail?: boolean
  stamp?: boolean
  send_email?: boolean
  email_addresses?: string[]
  customer?: Record<string, unknown>
  supplier_identification?: string
}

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

  async sendToProvider(id: string, data: SendInvoiceToProviderPayload) {
    return this.request<{ message: string; invoice?: InvoiceResource }>(
      `${this.resourcePath}/${id}/send`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    )
  }
}

export const InvoicesApi = new Invoices()
