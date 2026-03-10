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
  document: {
    id: number // Identificador del comprobante https://api.siigo.com/v1/document-types?type=FV
  };
  date: string; // Format: YYYY-MM-DD
  customer: {
    identification: string;
    branch_office?: number;
    person_type?: "Person" | "Company";
    id_type?: string;
    name?: string[];
  };
  cost_center?: number;
  currency?: {
    code: string;
    exchange_rate?: number;
  };
  seller?: number;
  items: SiigoItem[];
  payments: SiigoPayment[];
  observations?: string;
  stamp?: {
    send: boolean;
  };
  mail?: {
    send: boolean;
  };
}

// ============================================================================
// Purchase (Factura de Compra/Gasto) Types
// ============================================================================

export interface SiigoPurchaseRequest {
  document: {
    id: number // Identificador del comprobante https://api.siigo.com/v1/document-types?type=FC
  };
  date: string; // Format: YYYY-MM-DD
  supplier: {
    identification: string;
    branch_office?: number;
  };
  cost_center?: number;
  currency?: {
    code: string;
    exchange_rate?: number;
  };
  provider_invoice?: {
    prefix?: string;
    number: string;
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
  cost_center?: number;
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
// Customer (Terceros) Types
// ============================================================================

export interface SiigoCustomerRequest {
  type: "Customer" | "Supplier" | "Other";
  person_type: "Person" | "Company";
  id_type: string;
  identification: string;
  check_digit?: string;
  name: string[]; // [firstName, lastName] for Person, [name] for Company
  commercial_name?: string;
  active?: boolean;
  vat_responsible?: boolean;
  fiscal_responsibilities?: Array<{ code: string }>;
  address?: {
    address: string;
    city: {
      country_code: string;
      state_code: string;
      city_code: string;
    };
  };
  phones?: Array<{
    indicative?: string;
    number: string;
    extension?: string;
  }>;
  contacts?: Array<{
    first_name: string;
    last_name: string;
    email: string;
    phone?: {
      indicative?: string;
      number: string;
      extension?: string;
    };
  }>;
}

export interface SiigoCustomerResponse extends SiigoResponse {
  identification: string;
  name: string[];
}

// ============================================================================
// Common Utility Types
// ============================================================================

export interface SiigoItem {
  code: string;
  description: string;
  quantity: number;
  price: number;
  discount?: number;
  type?: "Product" | "FixedAsset" | "Account";
  tax?: {
    id: number;
  };
  taxes?: Array<{
    id: number;
  }>;
}

export interface SiigoPayment {
  id: number;
  value: number;
  due_date?: string;
}

export interface SiigoResponse<T = any> {
  id?: string;
  name?: string | string[];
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
  invoice_document_id?: number;
  purchase_document_id?: number;
  seller_id?: number;
  payment_id?: number;
  tax_id?: number;
  product_code?: string;
  purchase_payment_id?: number;
  purchase_seller_id?: number;
  purchase_tax_id?: number;
  purchase_product_code?: string;
}

export interface SiigoIdentification {
  code: string;
  name: string;
}
