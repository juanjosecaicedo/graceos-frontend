import { QueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { playNotificationSound } from "@/lib/sound";
import { notificationKeys } from "../types/notification-keys";
import type { NotificationData, NotificationsResult } from "../types";

export function updateNotificationsCache(
  queryClient: QueryClient,
  newNotification: NotificationData,
  rawPayload: unknown,
) {
  queryClient.setQueriesData<NotificationsResult>(
    { queryKey: notificationKeys.lists() },
    (old) => {
      if (!old) return old;
      if (old.notifications.some((n) => n.id === newNotification.id))
        return old;

      const updatedList = [newNotification, ...old.notifications];
      const unread = updatedList.filter((n) => !n.read_at).length;
      const total = (old.stats?.total ?? old.notifications.length) + 1;

      return {
        ...old,
        notifications: updatedList,
        stats: {
          ...old.stats,
          total,
          unread,
          readRate:
            updatedList.length > 0
              ? Math.round(
                  ((updatedList.length - unread) / updatedList.length) * 100,
                )
              : 0,
        },
      };
    },
  );

  queryClient.invalidateQueries({ queryKey: notificationKeys.all });

  const payload =
    rawPayload && typeof rawPayload === "object"
      ? (rawPayload as Record<string, unknown>)
      : null;
  const raw =
    payload?.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : payload;

  if (
    raw?.event === "appointment.created" ||
    raw?.appointment_id ||
    newNotification.type?.includes("Appointment")
  ) {
    queryClient.invalidateQueries({ queryKey: ["appointments"] });
    queryClient.invalidateQueries({
      queryKey: ["appointment-count-by-status"],
    });
  }

  playNotificationSound();
  toast.info(newNotification.title, {
    description: newNotification.message,
    duration: 6000,
  });
}
