import {BaseFilters} from "@/types/Api";

export interface Root {
  data: CommercialUser[]
  total: number
  page: number
  perPage: number
}

export interface Filters extends BaseFilters {}


export interface CommercialUser {
  id: number
  documentType: "NIT" | "Cédula de ciudadanía" | "Cédula de extranjería" | "Pasaporte" | "Otro"
  document: string
  name: string
  commercialName?: string

  personType: "Persona natural" | "Persona jurídica"
  businessPartnerType: "Proveedor" | "Cliente" | "Proveedor y Cliente"
  sector: "Comercial" | "Industrial" | "Servicios" | "Otro"
  ciiu?: string
  createdAt: string
  updatedAt: string

  //Adicional información
  address: string
  city: string
  state: string
  country: string
  zipCode?: string
  phone: string
  phone2?: string
  email: string
}

export interface CreateData extends Omit<CommercialUser, 'id' | 'createdAt' | 'updatedAt'> {
}

export interface UpdateData extends Partial<Omit<CommercialUser, 'id'>> {
  id: number | string
}

export type DataResponse = { data: CommercialUser }