export interface SiigoDocumentType {
  id: string | number
  name: string
  type: string
}

export interface SiigoUser {
  id: string | number
  first_name: string
  last_name: string
}

export interface SiigoTax {
  id: string | number
  name: string
  percentage: number
}

export interface SiigoPaymentType {
  id: string | number
  name: string
}

export interface SiigoItem {
  code: string
  name: string
}

export interface SiigoCostCenter {
  id: string | number
  name: string
}

export type SiigoMetadata = {
  documentTypes: SiigoDocumentType[]
  users: SiigoUser[]
  taxes: SiigoTax[]
  paymentTypes: SiigoPaymentType[]
  items: SiigoItem[]
  costCenters: SiigoCostCenter[]
}

export const EMPTY_SIIGO_METADATA: SiigoMetadata = {
  documentTypes: [],
  users: [],
  taxes: [],
  paymentTypes: [],
  items: [],
  costCenters: [],
}
