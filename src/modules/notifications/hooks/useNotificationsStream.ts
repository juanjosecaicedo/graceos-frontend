"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getEcho } from "@/lib/echo";
import { useAuth } from "@/context/auth-context";
import { parseIncomingNotification } from "../utils/parse-incoming-notification";
import { updateNotificationsCache } from "../utils/update-notifications-cache";

interface UseNotificationsStreamOptions {
  enabled?: boolean;
}

export function useNotificationsStream(options: UseNotificationsStreamOptions = {}) {
  const { enabled = true } = options;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const handledIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enabled || typeof window !== "undefined" && !user?.id) return;
    if (typeof window === "undefined" || !user?.id) return;

    const echo = getEcho();
    if (!echo) return;

    if (echo.connector?.pusher?.connection?.state === "disconnected") {
      echo.connector.pusher.connect();
    }

    const handleIncomingNotification = (rawPayload: unknown) => {
      try {
        const newNotification = parseIncomingNotification(rawPayload);
        if (!newNotification || handledIdsRef.current.has(newNotification.id)) return;

        handledIdsRef.current.add(newNotification.id);
        updateNotificationsCache(queryClient, newNotification, rawPayload);
      } catch (err) {
        console.error("Error al procesar notificación de Reverb:", err);
      }
    };

    const channelName = `App.Models.User.${user.id}`;
    const fallbackChannelName = `users.${user.id}`;

    const userChannel = echo.private(channelName);
    userChannel
      .notification(handleIncomingNotification)
      .listen(".NotificationCreated", handleIncomingNotification)
      .listen("NotificationCreated", handleIncomingNotification)
      .listen(".notification.created", handleIncomingNotification);

    const fallbackChannel = echo.private(fallbackChannelName);
    fallbackChannel
      .notification(handleIncomingNotification)
      .listen(".NotificationCreated", handleIncomingNotification)
      .listen("NotificationCreated", handleIncomingNotification)
      .listen(".notification.created", handleIncomingNotification);

    return () => {
      userChannel.stopListening(".NotificationCreated");
      userChannel.stopListening("NotificationCreated");
      userChannel.stopListening(".notification.created");
      echo.leave(channelName);

      fallbackChannel.stopListening(".NotificationCreated");
      fallbackChannel.stopListening("NotificationCreated");
      fallbackChannel.stopListening(".notification.created");
      echo.leave(fallbackChannelName);
    };
  }, [enabled, user?.id, queryClient]);
}
