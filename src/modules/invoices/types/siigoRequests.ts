import type { SiigoItem, SiigoPayment, SiigoVoucherItem } from "./siigoCommon"

export interface SiigoAuthRequest {
  username: string
  access_key: string
}

export interface SiigoAuthResponse {
  access_token: string
  expires_in: number
  token_type: string
}

export interface SiigoInvoiceRequest {
  document: { id: number }
  date: string
  customer: {
    identification: string
    branch_office?: number
    person_type?: "Person" | "Company"
    id_type?: string
    name?: string[]
  }
  cost_center?: number
  currency?: { code: string; exchange_rate?: number }
  seller?: number
  items: SiigoItem[]
  payments: SiigoPayment[]
  observations?: string
  stamp?: { send: boolean }
  mail?: { send: boolean }
}

export interface SiigoPurchaseRequest {
  document: { id: number }
  date: string
  supplier: {
    identification: string
    branch_office?: number
  }
  cost_center?: number
  currency?: { code: string; exchange_rate?: number }
  provider_invoice?: { prefix?: string; number: string }
  seller?: number
  items: SiigoItem[]
  payments: SiigoPayment[]
  observations?: string
}

export interface SiigoVoucherRequest {
  document: { id: number }
  date: string
  type: "DebtPayment" | "AdvancePayment"
  customer: {
    identification: string
    branch_office?: number
  }
  cost_center?: number
  items: SiigoVoucherItem[]
  payment: SiigoPayment
  observations?: string
}

export interface SiigoCustomerRequest {
  type: "Customer" | "Supplier" | "Other"
  person_type: "Person" | "Company"
  id_type: string
  identification: string
  check_digit?: string
  name: string[]
  commercial_name?: string
  active?: boolean
  vat_responsible?: boolean
  fiscal_responsibilities?: Array<{ code: string }>
  address?: {
    address: string
    city: { country_code: string; state_code: string; city_code: string }
  }
  phones?: Array<{ indicative?: string; number: string; extension?: string }>
  contacts?: Array<{
    first_name: string
    last_name: string
    email: string
    phone?: { indicative?: string; number: string; extension?: string }
  }>
}

