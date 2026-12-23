import { FileResource } from "@/modules/storage-manager/types/files";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";
import type { NotificationRecipients } from "@/types/notifications";

export interface NewsAuthor {
  name: string;
  avatar: string | null;
  color: string | null;
}

export interface NewsAttributes {
  title: string;
  content: string;
  category: string;
  status: "draft" | "published" | "archived";
  status_label: string;
  notification_recipients: NotificationRecipients;
  published_at: string | null;
  created_at: string;
  church_id: number;
  file_id: number | null;
  file: { data: FileResource } | null;
  updated_at: string;
  author?: NewsAuthor;
  comments_enabled: boolean;
  is_public: boolean;
  public_url: string | null;
  shares_count: number;
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  is_saved: boolean;
  liked_by: string[];
}

export type NewsResource = ApiResource<NewsAttributes>;
export type NewsCollection = ApiCollection<NewsAttributes>;

export interface NewsFilters extends BaseFilters {
  search?: string;
  category?: string;
  status?: string;
  saved?: number;
  page?: number;
}

export interface NewsCreateData {
  title: string;
  content: string;
  category: string;
  status: "draft" | "published";
  published_at?: string | null;
  file_id?: number | null;
  church_id?: number | null;
  notification_recipients: NotificationRecipients;
}

export interface NewsUpdateData extends Partial<NewsCreateData> {
  id: string | number;
}

export * from "./engagement";
export * from "./live";
