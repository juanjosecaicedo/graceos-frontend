import { BaseApi } from "@/lib/api/baseApi";
import {
  CreateNotificationData,
  NotificationData,
  NotificationsResult,
  RecipientOptions,
  UpdateNotificationData,
} from "../types";

class NotificationsApiClass extends BaseApi {
  constructor() {
    super("/api");
  }

  async getAll(page: number): Promise<NotificationsResult> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: "10",
    });

    const result = await this.request<{
      data?: { id: string; attributes: Omit<NotificationData, "id"> }[];
      meta?: { last_page?: number; total?: number };
    }>(`/notifications?${params}`);

    const items: NotificationData[] = (result.data || []).map((item) => {
      const attrs = item.attributes || ({} as Omit<NotificationData, "id">);
      return {
        id: item.id,
        ...attrs,
        title: attrs.title || "",
        message: attrs.message || "",
        data: (attrs as unknown as { data?: Record<string, unknown> }).data || {},
      };
    });
    const unread = items.filter((item) => !item.read_at).length;

    return {
      notifications: items,
      totalPages: result.meta?.last_page || 1,
      stats: {
        total: result.meta?.total ?? items.length,
        unread,
        readRate: items.length > 0 ? Math.round(((items.length - unread) / items.length) * 100) : 0,
      },
    };
  }

  async getRecipientOptions(): Promise<RecipientOptions> {
    return this.request<RecipientOptions>("/notifications/recipients");
  }

  async create(data: CreateNotificationData) {
    return this.request<{ data: { recipientCount?: number } }>("/notifications", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update({ id, ...data }: UpdateNotificationData) {
    return this.request<{ data: { recipientCount?: number } }>(`/notifications/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete(id: string) {
    return this.request<void>(`/notifications/${id}`, { method: "DELETE" });
  }

  async markAsRead(id: string) {
    return this.request<void>(`/notifications/${id}`, { method: "PUT" });
  }

  async markAllAsRead() {
    return this.request<void>("/notifications/read-all", { method: "PATCH" });
  }
}

export const NotificationsApi = new NotificationsApiClass();
