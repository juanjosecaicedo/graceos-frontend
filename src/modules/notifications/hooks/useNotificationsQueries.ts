import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { NotificationsApi } from "../api-client/notifications";
import { NotificationsResult, RecipientOptions } from "../types";
import { notificationKeys } from "../types/notification-keys";

export const useNotifications = (
  page: number,
  options?: Omit<UseQueryOptions<NotificationsResult, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: notificationKeys.list(page),
    queryFn: () => NotificationsApi.getAll(page),
    meta: {
      tags: ["notifications"],
      errorMessage: "Error al obtener las notificaciones",
    },
    ...options,
  });
};

export const useNotificationRecipients = (
  options?: Omit<UseQueryOptions<RecipientOptions, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: notificationKeys.recipients(),
    queryFn: () => NotificationsApi.getRecipientOptions(),
    meta: {
      tags: ["notifications"],
      errorMessage: "Error al obtener los destinatarios",
    },
    ...options,
  });
};
