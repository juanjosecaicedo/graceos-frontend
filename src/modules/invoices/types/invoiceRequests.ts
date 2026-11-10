import { InvoiceStatus, BillingProvider } from "./invoiceEnums"

export interface InvoicesResponse {
  success: boolean
  data?: unknown
  message?: string
  errors?: string[]
}

export interface InvoicesFilters {
  search?: string
  status?: InvoiceStatus | string
  provider?: BillingProvider | string
  churchId?: number
  commercialUserId?: number
  dateFrom?: Date | string
  dateTo?: Date | string
  minAmount?: number
  maxAmount?: number
}

export interface InvoiceGenerationRequest {
  sourceType: "expense" | "income" | "custom" | "manual"
  sourceId?: number
  churchId?: number
  commercialUserId?: number
  issueDate: string
  dueDate?: string
  customer?: {
    name: string
    identification: string
    identificationType: string
    email: string
    phone?: string
    address?: string
    city?: string
    department?: string
  }
  items: {
    sku?: string
    description: string
    quantity: number
    unitPrice: number
    taxRate?: number
    discountRate?: number
  }[]
  applyRules?: boolean
  sendImmediately?: boolean
  notes?: string
  internalNotes?: string
}

export interface SendInvoiceRequest {
  invoiceId: number
  provider: BillingProvider
  sendEmail?: boolean
  emailAddresses?: string[]
  generatePDF?: boolean
}

