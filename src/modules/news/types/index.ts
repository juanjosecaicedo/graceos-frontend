import { FileResource } from "@/modules/storage-manager/types/files";
import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

export interface NotificationRecipients {
  options: "all" | "local_church" | "districts" | "members" | "churches" | "teams" | "church_leaders";
  district_ids?: number[];
  member_ids?: number[];
  church_ids?: number[];
  team_ids?: number[];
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
}

export type NewsResource = ApiResource<NewsAttributes>;
export type NewsCollection = ApiCollection<NewsAttributes>;

export interface NewsFilters extends BaseFilters {
  search?: string;
  category?: string;
  status?: string;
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
