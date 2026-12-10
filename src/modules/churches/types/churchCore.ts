import type { FileAttributes } from "@/modules/storage-manager/types/files";
import type { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export type ChurchParent = {
  name: string;
  city: string;
  address: string;
  state: string;
};

export interface ChurchMetaData {
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  website_url: string;
  youtube_url: string;
  total_members: number;
  has_most_members: boolean;
}

export interface ChurchAttributes {
  name: string;
  type: "church" | "child_church" | "cell" | "preaching_point" | "mission_field";
  country: string;
  city: string;
  address: string;
  state: string;
  email: string | null;
  foundation_date: string | null;
  status: "active" | "development" | "inactive" | "closed";
  daily_verse_enabled?: boolean;
  daily_challenge_enabled?: boolean;
  daily_challenge_network?: boolean;
  latitude: string | null;
  longitude: string | null;
  color: string | null;
  district_id: number | null;
  parent_id: number | null;
  responsible_id: number | null;
  assistant_id: number | null;
  parent?: { data: ChurchParent };
  logo_id?: number | null;
  logo?: { data: { attributes: FileAttributes } };
  district: { data: { name: string } } | null;
  meta_data: ChurchMetaData;
  created_at: string;
  updated_at: string;
}

export type ChurchResource = ApiResource<ChurchAttributes>;
export type ChurchesCollection = ApiCollection<ChurchAttributes>;

export interface Filters extends BaseFilters {
  country?: string;
  status?: string;
  type?: string;
  district_id?: number;
  parent_id?: number;
}

export interface CreateData {
  name: string;
  type: string;
  country: string;
  city: string;
  address?: string;
  state?: string;
  email?: string;
  foundation_date?: string;
  status: string;
  latitude?: string | null;
  longitude?: string | null;
  color?: string;
  district_id?: number | null;
  parent_id?: number | null;
  responsible_id?: number | null;
  assistant_id?: number | null;
  logo_id?: number | null;
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number;
}
