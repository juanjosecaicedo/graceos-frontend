import type { ApiResource, ApiCollection } from "@/types/Api"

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

export type UpdateInvoiceItemBody = Partial<CreateInvoiceItemBody>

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

