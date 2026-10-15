/**
 * Additional types for Invoices module
 *
 * Export any custom types, interfaces, or type utilities here
 */

// Export all type modules
export * from "./dataico.types";
export * from "./siigo.types";
export * from "./rules.types";

// ============================================================================
// Enums
// ============================================================================

export enum InvoiceStatus {
  DRAFT = "draft",
  SENT = "sent",
  PAID = "paid",
  CANCELLED = "cancelled",
  ERROR = "error",
}

export enum BillingProvider {
  DATAICO = "dataico",
  SIIGO = "siigo",
}

// ============================================================================
// Response Types
// ============================================================================

export interface InvoicesResponse {
  success: boolean;
  data?: unknown;
  message?: string;
  errors?: string[];
}

// ============================================================================
// Filter Types
// ============================================================================

export interface InvoicesFilters {
  search?: string;
  status?: InvoiceStatus | string;
  provider?: BillingProvider | string;
  churchId?: number;
  commercialUserId?: number;
  dateFrom?: Date | string;
  dateTo?: Date | string;
  minAmount?: number;
  maxAmount?: number;
}

// ============================================================================
// Extended Types
// ============================================================================

export interface InvoiceWithItems {
  id: number;
  churchId?: number;
  commercialUserId?: number;
  invoiceNumber?: string;
  prefix?: string;
  status: string;
  provider?: string;
  invoiceType: "sale" | "purchase";
  subtotalAmount?: number;
  taxAmount?: number;
  totalAmount: number;
  issueDate: Date;
  dueDate?: Date;
  sentAt?: Date;
  paidAt?: Date;
  providerInvoiceId?: string;
  providerResponse?: unknown;
  customerName?: string;
  customerIdentification?: string;
  customerEmail?: string;
  notes?: string;
  internalNotes?: string;
  data?: unknown;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  items: InvoiceItemWithDetails[];
}

export interface InvoiceItemWithDetails {
  id: number;
  invoiceId: number;
  sourceType?: string;
  sourceId?: number;
  sku?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  originalPrice?: number;
  discountRate?: number;
  discountAmount?: number;
  subtotal: number;
  taxAmount?: number;
  total: number;
  taxCategory?: string;
  taxRate?: number;
  measuringUnit?: string;
  taxes?: unknown;
  retentions?: unknown;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Request Types
// ============================================================================

export interface InvoiceGenerationRequest {
  // Source information
  sourceType: "expense" | "income" | "custom" | "manual";
  sourceId?: number;

  // Invoice details
  churchId?: number;
  commercialUserId?: number;
  issueDate: string;
  dueDate?: string;

  // Customer
  customer?: {
    name: string;
    identification: string;
    identificationType: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    department?: string;
  };

  // Items
  items: {
    sku?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate?: number;
    discountRate?: number;
  }[];

  // Options
  applyRules?: boolean;
  sendImmediately?: boolean;
  notes?: string;
  internalNotes?: string;
}

export interface SendInvoiceRequest {
  invoiceId: number;
  provider: BillingProvider;
  sendEmail?: boolean;
  emailAddresses?: string[];
  generatePDF?: boolean;
}

// ============================================================================
// Configuration Types
// ============================================================================

export interface DataicoConfig {
  account_id: string;
  auth_token: string;
  user_email: string;
  environment?: "PRUEBAS" | "PRODUCCION";
  default_numbering?: {
    prefix?: string;
    resolution_number?: string;
  };
}

export interface SiigoConfig {
  username: string;
  access_key: string;
}

export interface InvoiceSettings {
  provider: BillingProvider;
  dataico?: DataicoConfig;
  siigo?: SiigoConfig;
  autoNumbering?: boolean;
  defaultPaymentTerms?: number; // Days
  defaultTaxRate?: number; // Percentage
}

