/**
 * Siigo API Types
 * Based on Siigo API v1 documentation
 * https://siigoapi.docs.apiary.io/#
 */

// ============================================================================
// Authentication Types
// ============================================================================

export interface SiigoAuthRequest {
  username: string;
  access_key: string;
}

export interface SiigoAuthResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

// ============================================================================
// Invoice (Factura de Venta) Types
// ============================================================================

export interface SiigoInvoiceRequest {
  document: { id: number };
  date: string; // Format: YYYY-MM-DD
  customer: {
    identification: string;
    branch_office?: number;
  };
  seller?: number;
  items: SiigoItem[];
  payments: SiigoPayment[];
  observations?: string;
}

// ============================================================================
// Purchase (Factura de Compra/Gasto) Types
// ============================================================================

export interface SiigoPurchaseRequest {
  document: { id: number };
  date: string; // Format: YYYY-MM-DD
  supplier: {
    identification: string;
    branch_office?: number;
  };
  seller?: number;
  items: SiigoItem[];
  payments: SiigoPayment[];
  observations?: string;
}

// ============================================================================
// Voucher (Recibo de Caja/Ingreso) Types
// ============================================================================

export interface SiigoVoucherRequest {
  document: { id: number };
  date: string; // Format: YYYY-MM-DD
  type: "DebtPayment" | "AdvancePayment";
  customer: {
    identification: string;
    branch_office?: number;
  };
  items: SiigoVoucherItem[];
  payment: SiigoPayment;
  observations?: string;
}

export interface SiigoVoucherItem {
  due?: {
    prefix: string;
    consecutive: number;
  };
  value: number;
}

// ============================================================================
// Common Utility Types
// ============================================================================

export interface SiigoItem {
  code: string;
  description: string;
  quantity: number;
  price: number;
  tax?: {
    id: number;
  };
}

export interface SiigoPayment {
  id: number;
  value: number;
  due_date?: string;
}

export interface SiigoResponse<T = any> {
  id?: string;
  name?: string;
  errors?: SiigoError[];
  status?: number;
  [key: string]: any;
}

export interface SiigoError {
  Code: string;
  Message: string;
  Params?: string[];
  Detail?: string;
}

export interface SiigoConfig {
  username: string;
  access_key: string;
  environment: "PRUEBAS" | "PRODUCCION";
  partner_id?: string;
}
