export interface DataicoTax {
  "tax-category": string
  "tax-rate": number
  "tax-amount"?: number
  "tax-base"?: number
  "base-amount"?: number
  "tax-description"?: string
}

export interface DataicoRetention {
  tax_category?: string
  tax_rate?: number
  "base-amount"?: number
  amount?: number
}

export interface DataicoCharge {
  "base-amount": number
  reason: string
  discount: boolean
}

export interface DataicoPrepayment {
  amount: number
  description: string
  received_date: string
}

export interface DataicoNumbering {
  resolution_number?: string
  prefix?: string
  flexible?: boolean
}

