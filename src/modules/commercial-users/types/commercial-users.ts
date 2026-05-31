import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface CommercialUserContactAttributes {
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code: string | null;
  phone: string;
  phone2: string | null;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface CommercialUserAttributes {
  document_type: string;
  document: string;
  name: string;
  commercial_name: string | null;
  person_type: string;
  business_partner_type: string;
  sector: string | null;
  ciiu: string | null;
  contact_information: {
    data: ApiResource<CommercialUserContactAttributes>;
  } | null;
  created_at: string;
  updated_at: string;
}

export type CommercialUserResource = ApiResource<CommercialUserAttributes>;
export type CommercialUsersCollection = ApiCollection<CommercialUserAttributes>;

export interface Filters extends BaseFilters {}

export interface CreateData {
  document_type: string;
  document: string;
  name: string;
  commercial_name?: string | null;
  person_type: string;
  business_partner_type: string;
  sector?: string | null;
  ciiu?: string | null;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string | null;
  phone?: string;
  phone2?: string | null;
  email?: string;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}

export type DataResponse = { data: CommercialUserResource };

export interface ContactInfoCreateData {
  commercial_user_id: string | number;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code?: string | null;
  phone: string;
  phone2?: string | null;
  email: string;
}

export interface ContactInfoUpdateData {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string | null;
  phone?: string;
  phone2?: string | null;
  email?: string;
}
