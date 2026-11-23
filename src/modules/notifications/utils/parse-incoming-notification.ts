import type { NotificationData } from "../types";
import { getNotificationDisplayText } from "./resolve-notification-text";

export function parseIncomingNotification(rawPayload: unknown): NotificationData | null {
  if (!rawPayload || typeof rawPayload !== "object") return null;

  const payload = rawPayload as Record<string, unknown>;
  const rawAttrs = (payload.attributes && typeof payload.attributes === "object"
    ? payload.attributes
    : null) as Record<string, unknown> | null;

  const rawData = (payload.data && typeof payload.data === "object"
    ? payload.data
    : null) as Record<string, unknown> | null;

  const dataAttrs = (rawData?.attributes && typeof rawData.attributes === "object"
    ? rawData.attributes
    : null) as Record<string, unknown> | null;

  const nestedData = (rawData?.data && typeof rawData.data === "object"
    ? rawData.data
    : null) as Record<string, unknown> | null;

  const itemData: Record<string, unknown> = rawAttrs
    ? { id: payload.id, ...rawAttrs }
    : dataAttrs
      ? { id: rawData?.id, ...dataAttrs }
      : rawData
        ? { id: payload.id, ...rawData }
        : payload;

  const innerData = (itemData.data && typeof itemData.data === "object"
    ? itemData.data
    : nestedData) as Record<string, unknown> | null;

  const notificationId = String(itemData.id ?? itemData.notification_id ?? Date.now());
  const title = String(itemData.title || itemData.subject || innerData?.title || "");
  const message = String(itemData.message || itemData.body || itemData.content || innerData?.message || innerData?.body || "");
  const priority = (itemData.priority ?? innerData?.priority ?? null) as NotificationData["priority"];
  const senderId = itemData.sender_id ? String(itemData.sender_id) : innerData?.sender_id ? String(innerData.sender_id) : null;
  const groupId = itemData.group_id ? String(itemData.group_id) : innerData?.group_id ? String(innerData.group_id) : null;
  const sourceId = itemData.source_id ? String(itemData.source_id) : innerData?.source_id ? String(innerData.source_id) : null;
  const notifiableType = String(itemData.notifiable_type || innerData?.notifiable_type || "");
  const createdAt = String(itemData.created_at || innerData?.created_at || new Date().toISOString());

  const rawNotification: NotificationData = {
    id: notificationId,
    title,
    message,
    priority,
    sender_id: senderId,
    group_id: groupId,
    read_at: (itemData.read_at as string | null) ?? null,
    type: String(itemData.type || itemData.notifiable_type || "notification"),
    source_id: sourceId,
    notifiable_type: notifiableType,
    created_at: createdAt,
  };

  const resolved = getNotificationDisplayText({
    ...rawNotification,
    data: (itemData.data || innerData || rawData || {}) as unknown as Record<string, unknown>,
  } as unknown as NotificationData);

  return {
    ...rawNotification,
    title: resolved.title,
    message: resolved.message,
  };
}
