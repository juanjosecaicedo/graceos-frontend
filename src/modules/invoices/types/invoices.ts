import type { ApiResource, ApiCollection } from "@/types/Api"

export interface InvoiceAttributes {
  invoice_number?: string
  prefix?: string
  status: string
  provider?: string
  type?: string
  subtotal_amount?: string
  tax_amount?: string
  total_amount: string
  issue_date: string
  due_date?: string
  sent_at?: string
  paid_at?: string
  provider_invoice_id?: string
  customer_name?: string
  customer_email?: string
  customer_identification?: string
  notes?: string
  internal_notes?: string
  data?: string[]
  church_id?: number
  commercial_user_id?: string
  church: {
    data: {
      name: string
      address: string
      email: string
    }
  }
  created_at: string
  updated_at: string
}

export type InvoiceResource = ApiResource<InvoiceAttributes>
export type InvoicesCollection = ApiCollection<InvoiceAttributes>

export interface InvoiceFilters {
  search?: string
  status?: string
  provider?: string
  type?: string
  church_id?: number
  page?: number
  per_page?: number
  [key: string]: unknown
}

export interface CreateInvoiceBody {
  prefix?: string
  status?: string
  provider?: string
  type?: string
  subtotal_amount?: number
  tax_amount?: number
  total_amount?: number
  issue_date?: string
  due_date?: string
  sent_at?: string
  paid_at?: string
  provider_invoice_id?: string
  provider_response?: string[]
  customer_name?: string
  customer_email?: string
  customer_identification?: string
  notes?: string
  internal_notes?: string
  data?: string[]
  church_id?: number
  commercial_user_id?: string
  apply_rules?: boolean
  send_immediately?: boolean
  items?: CreateInvoiceItemBody[]
}

export type UpdateInvoiceBody = Partial<Omit<CreateInvoiceBody, "church_id">>

export interface CreateInvoiceItemBody {
  description: string
  quantity: number
  unit_price: number
  sku?: string
  tax_rate?: number
  tax_category?: string
  discount_rate?: number
  measuring_unit?: string
  source_type?: string
  source_id?: number
}

export interface InvoiceItemAttributes {
  invoice_id: number
  source_type?: string
  source_id?: number
  sku?: string
  description: string
  quantity: string
  unit_price: string
  original_price?: string
  discount_rate?: string
  discount_amount?: string
  subtotal: string
  tax_amount?: string
  total_amount: string
  tax_category?: string
  tax_rate?: string
  measuring_unit?: string
  created_at: string
  updated_at: string
}

export type InvoiceItemResource = ApiResource<InvoiceItemAttributes>
export type InvoiceItemsCollection = ApiCollection<InvoiceItemAttributes>

export type UpdateInvoiceItemBody = Partial<CreateInvoiceItemBody>
