export interface SiigoItem {
  code: string
  description: string
  quantity: number
  price: number
  discount?: number
  type?: "Product" | "FixedAsset" | "Account"
  tax?: { id: number }
  taxes?: Array<{ id: number }>
}

export interface SiigoPayment {
  id: number
  value: number
  due_date?: string
}

export interface SiigoVoucherItem {
  due?: {
    prefix: string
    consecutive: number
  }
  value: number
}

export interface SiigoResponse {
  id?: string
  name?: string | string[]
  errors?: SiigoError[]
  status?: number
  [key: string]: unknown
}

export interface SiigoError {
  Code: string
  Message: string
  Params?: string[]
  Detail?: string
}

export interface SiigoCustomerResponse extends SiigoResponse {
  identification: string
  name: string[]
}

export interface SiigoConfig {
  username: string
  access_key: string
  environment: "PRUEBAS" | "PRODUCCION"
  partner_id?: string
  invoice_document_id?: number
  purchase_document_id?: number
  seller_id?: number
  payment_id?: number
  tax_id?: number
  product_code?: string
  purchase_payment_id?: number
  purchase_seller_id?: number
  purchase_tax_id?: number
  purchase_product_code?: string
}

export interface SiigoIdentification {
  code: string
  name: string
}

