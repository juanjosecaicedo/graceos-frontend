import type { ApiLinks, ApiMeta, ApiResource } from "@/types/Api";

export interface ChurchResponsibleChurchData {
  name?: string | null;
  address?: string | null;
  email?: string | null;
}

export interface ChurchResponsibleAttributes {
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  color?: string | null;
  avatar_url?: string | null;
  status?: string | null;
  church_id?: number | null;
  churches?: string | null;
  church?: { data?: ChurchResponsibleChurchData | null } | null;
}

export type ChurchResponsibleApiResource = ApiResource<ChurchResponsibleAttributes>;

export interface ChurchResponsible {
  id: string | number;
  fullName: string;
  churches: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  color: string;
  avatarUrl?: string | null;
  status: string;
  churchName: string;
  churchAddress: string;
  churchEmail: string;
}

export interface ChurchResponsiblesFilters {
  perPage?: number;
  page?: number;
  church_id?: number | string;
  type?: string;
  status?: string;
  search?: string;
}

export interface ChurchResponsiblesApiResponse {
  data: ChurchResponsibleApiResource[];
  links: ApiLinks;
  meta: ApiMeta;
}

export interface ChurchResponsiblesResponse {
  data: ChurchResponsible[];
  meta: ApiMeta;
}
