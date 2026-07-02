import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { NotificationsApi } from "../api-client/notifications";
import { NotificationsResult, RecipientOptions } from "../types";

export const useNotifications = (
  page: number,
  options?: Omit<UseQueryOptions<NotificationsResult, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: ["notifications", "index", page],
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
    queryKey: ["notifications", "recipients"],
    queryFn: () => NotificationsApi.getRecipientOptions(),
    meta: {
      tags: ["notifications"],
      errorMessage: "Error al obtener los destinatarios",
    },
    ...options,
  });
};
