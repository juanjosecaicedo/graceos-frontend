import { BaseFilters, BaseRootResponse } from "@/types/Api";
import { NotificationRecipients } from "@/modules/events/types";

export interface News {
  id: number;
  churchId?: number | null;
  title: string;
  content: string;
  category: string;
  visibility: "publico" | "privado" | "solo_lideres" | null;
  date: string | Date;
  notificationRecipients?: NotificationRecipients | null;
  fileId?: number | null;
  createdBy: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  author?: string;
  color?: string;
}

export interface NewsFilters extends BaseFilters {
  search?: string;
  category?: string;
  churchId?: number;
}

export interface NewsResponse extends BaseRootResponse {
  data: News[];
}

export type NewsCreateData = Omit<News, 'id' | 'createdAt' | 'updatedAt' | 'author' | 'color'>;
export interface NewsUpdateData extends Partial<NewsCreateData> {
  id: number;
}
