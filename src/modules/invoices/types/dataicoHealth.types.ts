export interface DataicoHealth {
  version: string
  coverage?: string
  policy_number?: string
  contract_number?: string
  period_start_date?: string
  period_end_date?: string
  provider_code?: string
  payment_modality?: string
  person?: DataicoHealthPerson
  associated_users?: DataicoHealthAssociatedUser[]
  recaudos?: DataicoHealthRecaudo[]
}

export interface DataicoHealthPerson {
  first_name: string
  last_name: string
  identification: string
  identification_type: string
  dian_identification_type: string
  identification_origin_country?: string
}

export interface DataicoHealthAssociatedUser {
  coverage: string
  policy_number: string
  contract_number: string
  provider_code: string
  user_type: string
  payment_modality: string
  person: DataicoHealthPerson
  recaudo?: DataicoHealthRecaudo
  mipres_number?: string
  authorization_number?: string
  "mipres-delivery-number"?: string
}

export interface DataicoHealthRecaudo {
  amount: string
  issue_date: string
  medical_fee_code: string
}

