/**
 * Siigo API Types
 * Placeholder for future Siigo integration
 * Based on Siigo API documentation
 */

// ============================================================================
// Request Types (Placeholder)
// ============================================================================

export interface SiigoInvoiceRequest {
  // TODO: Define based on Siigo API documentation
  customer: SiigoCustomer;
  items: SiigoInvoiceItem[];
  payments: SiigoPayment[];
  date: string;
  observations?: string;
}

export interface SiigoCustomer {
  identification: string;
  branch_office?: number;
}

export interface SiigoInvoiceItem {
  code: string;
  description: string;
  quantity: number;
  price: number;
  discount?: number;
  taxes?: SiigoTax[];
}

export interface SiigoTax {
  id: number;
  name?: string;
  percentage?: number;
}

export interface SiigoPayment {
  id: number;
  value: number;
  due_date?: string;
}

// ============================================================================
// Response Types (Placeholder)
// ============================================================================

export interface SiigoInvoiceResponse {
  id: string;
  number: number;
  name: string;
  date: string;
  customer: SiigoCustomer;
  total: number;
  balance: number;
  status?: string;
}

// ============================================================================
// Helper Types
// ============================================================================

export type SiigoDocumentType =
  | "FV" // Factura de Venta
  | "NC" // Nota Crédito
  | "ND"; // Nota Débito

export type SiigoInvoiceStatus =
  | "active"
  | "cancelled"
  | "draft";
