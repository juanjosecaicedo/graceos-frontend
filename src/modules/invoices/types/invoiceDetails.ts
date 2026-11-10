import { BillingProvider } from "./invoiceEnums"
import type { SiigoConfig } from "./siigoCommon"

export interface InvoiceWithItems {
  id: number
  churchId?: number
  commercialUserId?: number
  invoiceNumber?: string
  prefix?: string
  status: string
  provider?: string
  invoiceType: "sale" | "purchase"
  subtotalAmount?: number
  taxAmount?: number
  totalAmount: number
  issueDate: Date
  dueDate?: Date
  sentAt?: Date
  paidAt?: Date
  providerInvoiceId?: string
  providerResponse?: unknown
  customerName?: string
  customerIdentification?: string
  customerEmail?: string
  notes?: string
  internalNotes?: string
  data?: unknown
  errorMessage?: string
  createdAt: Date
  updatedAt: Date
  items: InvoiceItemWithDetails[]
}

export interface InvoiceItemWithDetails {
  id: number
  invoiceId: number
  sourceType?: string
  sourceId?: number
  sku?: string
  description: string
  quantity: number
  unitPrice: number
  originalPrice?: number
  discountRate?: number
  discountAmount?: number
  subtotal: number
  taxAmount?: number
  total: number
  taxCategory?: string
  taxRate?: number
  measuringUnit?: string
  taxes?: unknown
  retentions?: unknown
  createdAt: Date
  updatedAt: Date
}

export interface DataicoConfig {
  account_id: string
  auth_token: string
  user_email: string
  environment?: "PRUEBAS" | "PRODUCCION"
  default_numbering?: {
    prefix?: string
    resolution_number?: string
  }
}


export interface InvoiceSettings {
  provider: BillingProvider
  dataico?: DataicoConfig
  siigo?: SiigoConfig
  autoNumbering?: boolean
  defaultPaymentTerms?: number
  defaultTaxRate?: number
}
