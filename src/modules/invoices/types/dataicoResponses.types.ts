export interface DataicoInvoiceResponse {
  success: boolean
  message?: string
  data?: DataicoInvoiceData
  errors?: DataicoError[]
}

export interface DataicoInvoiceData {
  id: string
  invoice_number: string
  prefix?: string
  uuid?: string
  issue_date: string
  status: string
  pdf_url?: string
  xml_url?: string
  qr_code?: string
  total_amount: number
  created_at: string
  updated_at: string
}

export interface DataicoError {
  field?: string
  message: string
  code?: string
}

export interface DataicoWebhookPayload {
  event: "invoice.created" | "invoice.sent" | "invoice.accepted" | "invoice.rejected"
  invoice_id: string
  invoice_number: string
  status: string
  timestamp: string
  data?: unknown
}

export type DataicoEnvironment = "PRUEBAS" | "PRODUCCION"

export type DataicoInvoiceStatus =
  | "draft"
  | "pending"
  | "sent"
  | "accepted"
  | "rejected"
  | "cancelled"

export type DataicoPaymentMeansType =
  | "DEBITO"
  | "CREDITO"
  | "CONTADO"
  | "OTRO"

export type DataicoPaymentMeans =
  | "DEBIT_CARD"
  | "CREDIT_CARD"
  | "CASH"
  | "TRANSFER"
  | "CHECK"
  | "OTHER"

export type DataicoTaxCategory =
  | "IVA"
  | "INC"
  | "ICA"
  | "CONSUMO"

export type DataicoPartyType =
  | "PERSONA_JURIDICA"
  | "PERSONA_NATURAL"

export type DataicoIdentificationType =
  | "NIT"
  | "CC"
  | "CE"
  | "NUIP"
  | "PASAPORTE"
  | "TARJETA_IDENTIDAD"
  | "REGISTRO_CIVIL"
  | "CEDULA_EXTRANJERIA"

