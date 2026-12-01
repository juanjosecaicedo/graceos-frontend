import type { TFunction } from "@/context/i18n-context";
import { NotificationData } from "../types";

export function getNotificationDisplayText(
  notification: NotificationData,
  t?: TFunction
): {
  title: string;
  message: string;
} {
  const translate = (key: string, params?: Record<string, string | number>): string =>
    t ? t(key, params) : key;

  let title = notification.title?.trim() || "";
  let message = notification.message?.trim() || "";

  // If both title and message are already non-empty strings, return them
  if (title && message) {
    return { title, message };
  }

  const type = notification.type || "";
  const rawData = ((notification as unknown as { data?: Record<string, unknown> }).data ||
    {}) as Record<string, unknown>;

  if (!title) {
    if (type.includes("DailyVerseExpiredAlertNotification")) {
      const date = rawData.assigned_date ? String(rawData.assigned_date) : "";
      title = date
        ? translate("notifications.fallback.daily_verse_expired_with_date", { date })
        : translate("notifications.fallback.daily_verse_expired_title");
    } else if (type.includes("DailyVerseRejectedAlertNotification")) {
      const date = rawData.assigned_date ? String(rawData.assigned_date) : "";
      title = date
        ? translate("notifications.fallback.daily_verse_rejected_with_date", { date })
        : translate("notifications.fallback.daily_verse_rejected_title");
    } else if (type.includes("ServiceReminderNotification")) {
      title = rawData.service_name
        ? translate("notifications.fallback.service_reminder_named_title", {
            name: String(rawData.service_name),
          })
        : translate("notifications.fallback.service_reminder_title");
    } else if (type.includes("Appointment")) {
      title = translate("notifications.fallback.appointment_title");
    } else if (type.includes("Volunteer")) {
      title = translate("notifications.fallback.volunteer_title");
    } else {
      title = translate("notifications.fallback.default_title");
    }
  }

  if (!message) {
    if (type.includes("DailyVerseExpiredAlertNotification")) {
      const member = rawData.member_name
        ? String(rawData.member_name)
        : rawData.member_id
          ? `Miembro #${rawData.member_id}`
          : translate("notifications.fallback.daily_verse_default_member");
      const phase =
        rawData.phase === "upload"
          ? translate("notifications.fallback.daily_verse_phase_upload")
          : translate("notifications.fallback.daily_verse_phase_response");
      message = translate("notifications.fallback.daily_verse_expired_body", {
        member,
        phase,
      });
    } else if (type.includes("DailyVerseRejectedAlertNotification")) {
      const member = rawData.member_name
        ? String(rawData.member_name)
        : rawData.member_id
          ? `Miembro #${rawData.member_id}`
          : translate("notifications.fallback.daily_verse_default_member");
      const reasonSuffix = rawData.reason
        ? translate("notifications.fallback.daily_verse_reason_prefix", {
            reason: String(rawData.reason),
          })
        : "";
      message = translate("notifications.fallback.daily_verse_rejected_body", {
        member,
        reason: reasonSuffix,
      });
    } else if (type.includes("ServiceReminderNotification")) {
      message = rawData.start_time
        ? translate("notifications.fallback.service_reminder_time_body", {
            time: String(rawData.start_time),
          })
        : translate("notifications.fallback.service_reminder_body");
    } else if (type.includes("Appointment")) {
      message = translate("notifications.fallback.appointment_body");
    } else if (type.includes("Volunteer")) {
      message = translate("notifications.fallback.volunteer_body");
    } else {
      message = translate("notifications.fallback.default_message");
    }
  }

  return { title, message };
}
