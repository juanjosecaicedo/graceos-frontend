import { useMutation, useQueryClient } from "@tanstack/react-query";
import { NotificationsApi } from "../api-client/notifications";
import { CreateNotificationData, NotificationsResult, UpdateNotificationData } from "../types";
import { notificationKeys } from "../types/notification-keys";

export const useNotificationsMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: (data: CreateNotificationData) => NotificationsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });

  const update = useMutation({
    mutationFn: (data: UpdateNotificationData) => NotificationsApi.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });

  const destroy = useMutation({
    mutationFn: (id: string) => NotificationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });

  const markAsRead = useMutation({
    mutationFn: (id: string) => NotificationsApi.markAsRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.lists() });
      queryClient.setQueriesData<NotificationsResult>({ queryKey: notificationKeys.lists() }, (old) => {
        if (!old) return old;
        return {
          ...old,
          notifications: old.notifications.map((n) =>
            n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n
          ),
        };
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: () => NotificationsApi.markAllAsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.lists() });
      queryClient.setQueriesData<NotificationsResult>({ queryKey: notificationKeys.lists() }, (old) => {
        if (!old) return old;
        return {
          ...old,
          notifications: old.notifications.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })),
        };
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });
    },
  });

  return {
    create,
    update,
    destroy,
    markAsRead,
    markAllAsRead,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
