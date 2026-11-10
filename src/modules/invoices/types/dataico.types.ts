import type { DataicoHealth } from "./dataicoHealth.types"
import type { DataicoTax, DataicoRetention, DataicoCharge, DataicoPrepayment, DataicoNumbering } from "./dataicoTaxCharges.types"

export * from "./dataicoHealth.types"
export * from "./dataicoResponses.types"
export * from "./dataicoTaxCharges.types"

export interface DataicoInvoiceRequest {
  actions: DataicoActions
  invoice: DataicoInvoice
}

export interface DataicoActions {
  send_dian: boolean
  send_email: boolean
  email?: string
  pdf?: string
  attachments?: DataicoAttachment[]
}

export interface DataicoAttachment {
  name: string
  data: string
}

export interface DataicoInvoice {
  issue_date: string
  invoice_type_code: string
  items: DataicoInvoiceItem[]
  payment_means_type: string
  payment_means: string
  customer: DataicoCustomer
  dataico_account_id: string
  env: "PRUEBAS" | "PRODUCCION"
  currency?: string
  currency_exchange_rate?: number
  currency_exchange_rate_date?: string
  number?: string
  numbering?: DataicoNumbering
  operation?: string
  order_reference?: string
  payment_date?: string
  charges?: DataicoCharge[]
  retentions?: DataicoRetention[]
  prepayments?: DataicoPrepayment[]
  notes?: string[]
  health?: DataicoHealth
}

export interface DataicoInvoiceItem {
  description: string
  quantity: number
  price: number
  measuring_unit?: string
  sku?: string
  taxes?: DataicoTax[]
  retentions?: DataicoRetention[]
  "original-price"?: number
  "discount-rate"?: number
  "mandante-identification"?: string
  "mandante-identification-type"?: string
}

export interface DataicoCustomer {
  party_identification: string
  party_identification_type: string
  party_type: string
  email: string
  company_name?: string
  first_name?: string
  family_name?: string
  phone?: string
  address_line?: string
  city?: string
  department?: string
  country_code?: string
  tax_level_code?: string
  regimen?: string
  id?: string
  updated_at?: string
}
