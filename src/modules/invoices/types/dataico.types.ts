/**
 * Dataico API Types
 * Based on Dataico API v2 documentation
 * https://app.dataico.com/json-api
 */

// ============================================================================
// Request Types
// ============================================================================

export interface DataicoInvoiceRequest {
  actions: DataicoActions;
  invoice: DataicoInvoice;
}

export interface DataicoActions {
  send_dian: boolean;
  send_email: boolean;
  email?: string; // Multiple emails separated by semicolon
  pdf?: string;
  attachments?: DataicoAttachment[];
}

export interface DataicoAttachment {
  name: string;
  data: string; // Base64 encoded
}

export interface DataicoInvoice {
  // Required fields
  issue_date: string; // Format: DD/MM/YYYY
  invoice_type_code: string; // FACTURA_VENTA, etc.
  items: DataicoInvoiceItem[];
  payment_means_type: string; // DEBITO, CREDITO, etc.
  payment_means: string; // DEBIT_CARD, CREDIT_CARD, etc.
  customer: DataicoCustomer;
  dataico_account_id: string;
  env: "PRUEBAS" | "PRODUCCION";

  // Optional fields
  currency?: string; // USD, COP, EUR, etc.
  currency_exchange_rate?: number;
  currency_exchange_rate_date?: string;
  number?: string;
  numbering?: DataicoNumbering;
  operation?: string; // ESTANDAR, etc.
  order_reference?: string;
  payment_date?: string; // DD/MM/YYYY HH:mm:ss
  charges?: DataicoCharge[];
  retentions?: DataicoRetention[];
  prepayments?: DataicoPrepayment[];
  notes?: string[];
  health?: DataicoHealth; // For health sector
}

export interface DataicoInvoiceItem {
  description: string;
  quantity: number;
  price: number;
  measuring_unit?: string; // CEN, UND, etc.
  sku?: string;
  taxes?: DataicoTax[];
  retentions?: DataicoRetention[];
  "original-price"?: number;
  "discount-rate"?: number;
  "mandante-identification"?: string;
  "mandante-identification-type"?: string;
}

export interface DataicoTax {
  "tax-category": string; // IVA, INC, etc.
  "tax-rate": number;
  "tax-amount"?: number;
  "tax-base"?: number;
  "base-amount"?: number;
  "tax-description"?: string;
}

export interface DataicoRetention {
  tax_category?: string;
  tax_rate?: number;
  "base-amount"?: number;
  amount?: number;
}

export interface DataicoCharge {
  "base-amount": number;
  reason: string;
  discount: boolean;
}

export interface DataicoPrepayment {
  amount: number;
  description: string;
  received_date: string; // DD/MM/YYYY
}

export interface DataicoCustomer {
  party_identification: string;
  party_identification_type: string; // NIT, CC, NUIP, etc.
  party_type: string; // PERSONA_JURIDICA, PERSONA_NATURAL
  email: string;

  // Optional fields
  company_name?: string;
  first_name?: string;
  family_name?: string;
  phone?: string;
  address_line?: string;
  city?: string; // Code or name
  department?: string; // Code or name
  country_code?: string; // CO, US, etc.
  tax_level_code?: string; // SIMPLIFICADO, RESPONSABLE_IVA, etc.
  regimen?: string; // AUTORRETENEDOR, etc.
  id?: string;
  updated_at?: string;
}

export interface DataicoNumbering {
  resolution_number?: string;
  prefix?: string;
  flexible?: boolean;
}

export interface DataicoHealth {
  version: string; // API_SALUD_V1
  coverage?: string;
  policy_number?: string;
  contract_number?: string;
  period_start_date?: string;
  period_end_date?: string;
  provider_code?: string;
  payment_modality?: string;
  person?: DataicoHealthPerson;
  associated_users?: DataicoHealthAssociatedUser[];
  recaudos?: DataicoHealthRecaudo[];
}

export interface DataicoHealthPerson {
  first_name: string;
  last_name: string;
  identification: string;
  identification_type: string;
  dian_identification_type: string;
  identification_origin_country?: string;
}

export interface DataicoHealthAssociatedUser {
  coverage: string;
  policy_number: string;
  contract_number: string;
  provider_code: string;
  user_type: string;
  payment_modality: string;
  person: DataicoHealthPerson;
  recaudo?: DataicoHealthRecaudo;
  mipres_number?: string;
  authorization_number?: string;
  "mipres-delivery-number"?: string;
}

export interface DataicoHealthRecaudo {
  amount: string;
  issue_date: string;
  medical_fee_code: string;
}

// ============================================================================
// Response Types
// ============================================================================

export interface DataicoInvoiceResponse {
  success: boolean;
  message?: string;
  data?: DataicoInvoiceData;
  errors?: DataicoError[];
}

export interface DataicoInvoiceData {
  id: string;
  invoice_number: string;
  prefix?: string;
  uuid?: string; // CUFE
  issue_date: string;
  status: string;
  pdf_url?: string;
  xml_url?: string;
  qr_code?: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface DataicoError {
  field?: string;
  message: string;
  code?: string;
}

// ============================================================================
// Webhook Types
// ============================================================================

export interface DataicoWebhookPayload {
  event: "invoice.created" | "invoice.sent" | "invoice.accepted" | "invoice.rejected";
  invoice_id: string;
  invoice_number: string;
  status: string;
  timestamp: string;
  data?: unknown;
}

// ============================================================================
// Helper Types
// ============================================================================

export type DataicoEnvironment = "PRUEBAS" | "PRODUCCION";

export type DataicoInvoiceStatus =
  | "draft"
  | "pending"
  | "sent"
  | "accepted"
  | "rejected"
  | "cancelled";

export type DataicoPaymentMeansType =
  | "DEBITO"
  | "CREDITO"
  | "CONTADO"
  | "OTRO";

export type DataicoPaymentMeans =
  | "DEBIT_CARD"
  | "CREDIT_CARD"
  | "CASH"
  | "TRANSFER"
  | "CHECK"
  | "OTHER";

export type DataicoTaxCategory =
  | "IVA"
  | "INC"
  | "ICA"
  | "CONSUMO";

export type DataicoPartyType =
  | "PERSONA_JURIDICA"
  | "PERSONA_NATURAL";

export type DataicoIdentificationType =
  | "NIT"
  | "CC"
  | "CE"
  | "NUIP"
  | "PASAPORTE"
  | "TARJETA_IDENTIDAD"
  | "REGISTRO_CIVIL"
  | "CEDULA_EXTRANJERIA";
