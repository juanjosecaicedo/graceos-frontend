import { ApiCollection, ApiResource } from "@/types/Api";

export interface PublicNewsAttributes {
  title: string;
  content: string;
  category: string | null;
  published_at: string;
  church_name: string | null;
  image_url: string | null;
  public_url: string | null;
  likes_count: number;
  comments_count: number;
}

export type PublicNewsResource = ApiResource<PublicNewsAttributes>;
export type PublicNewsCollection = ApiCollection<PublicNewsAttributes>;
