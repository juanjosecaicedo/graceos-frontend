"use client"

import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getEcho } from "@/lib/echo"
import { playNotificationSound } from "@/lib/sound"
import { useAuth } from "@/context/auth-context"
import { notificationKeys } from "../types/notification-keys"
import type { NotificationData, NotificationsResult } from "../types"

interface UseNotificationsStreamOptions {
  enabled?: boolean
}

export function useNotificationsStream(options: UseNotificationsStreamOptions = {}) {
  const { enabled = true } = options
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const handledIdsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!enabled || typeof window === "undefined" || !user?.id) {
      return
    }

    const echo = getEcho()
    if (!echo) {
      return
    }

    // Asegurar que la conexión de Pusher esté activa al autenticarse el usuario
    if (echo.connector?.pusher?.connection?.state === "disconnected") {
      echo.connector.pusher.connect()
    }

    const handleIncomingNotification = (rawPayload: any) => {
      try {
        if (!rawPayload) return

        const itemData = rawPayload.attributes
          ? { id: rawPayload.id, ...rawPayload.attributes }
          : rawPayload.data?.attributes
            ? { id: rawPayload.data.id, ...rawPayload.data.attributes }
            : rawPayload.data
              ? { id: rawPayload.id, ...rawPayload.data }
              : rawPayload

        const notificationId = String(itemData.id ?? itemData.notification_id ?? Date.now())

        // Evitar procesar duplicados en la misma sesión
        if (handledIdsRef.current.has(notificationId)) {
          return
        }
        handledIdsRef.current.add(notificationId)

        const newNotification: NotificationData = {
          id: notificationId,
          title: itemData.title || itemData.subject || itemData.data?.title || "Nueva notificación",
          message:
            itemData.message ||
            itemData.body ||
            itemData.content ||
            itemData.data?.message ||
            itemData.data?.body ||
            "",
          priority: itemData.priority ?? itemData.data?.priority ?? null,
          sender_id: itemData.sender_id
            ? String(itemData.sender_id)
            : itemData.data?.sender_id
              ? String(itemData.data.sender_id)
              : null,
          group_id: itemData.group_id
            ? String(itemData.group_id)
            : itemData.data?.group_id
              ? String(itemData.data.group_id)
              : null,
          read_at: itemData.read_at ?? null,
          type: itemData.type || itemData.notifiable_type || "notification",
          source_id: itemData.source_id
            ? String(itemData.source_id)
            : itemData.data?.source_id
              ? String(itemData.data.source_id)
              : null,
          notifiable_type: itemData.notifiable_type || itemData.data?.notifiable_type || "",
          created_at:
            itemData.created_at || itemData.data?.created_at || new Date().toISOString(),
        }

        // Actualizar caché de TanStack Query directamente
        queryClient.setQueriesData<NotificationsResult>(
          { queryKey: notificationKeys.lists() },
          (old) => {
            if (!old) return old
            const exists = old.notifications.some((n) => n.id === newNotification.id)
            if (exists) return old

            const updatedList = [newNotification, ...old.notifications]
            const unread = updatedList.filter((n) => !n.read_at).length
            const total = (old.stats?.total ?? old.notifications.length) + 1

            return {
              ...old,
              notifications: updatedList,
              stats: {
                ...old.stats,
                total,
                unread,
                readRate:
                  updatedList.length > 0
                    ? Math.round(((updatedList.length - unread) / updatedList.length) * 100)
                    : 0,
              },
            }
          }
        )

        // Invalidar queries para sincronización completa en background
        queryClient.invalidateQueries({ queryKey: notificationKeys.all })

        // Si la notificación pertenece a citas, actualizar lista y contador de citas
        if (
          itemData.event === "appointment.created" ||
          itemData.appointment_id ||
          itemData.type?.includes("Appointment") ||
          itemData.notifiable_type?.includes("Appointment")
        ) {
          queryClient.invalidateQueries({ queryKey: ["appointments"] })
          queryClient.invalidateQueries({ queryKey: ["appointment-count-by-status"] })
        }

        // Notificar visualmente mediante Toast y auditivamente
        playNotificationSound()
        toast.info(newNotification.title, {
          description: newNotification.message,
          position: "top-right",
        })
      } catch (err) {
        console.error("Error al procesar notificación de Reverb:", err)
      }
    }

    const channelName = `App.Models.User.${user.id}`
    const fallbackChannelName = `users.${user.id}`

    // Suscripción al canal privado estándar de notificaciones de Laravel
    const userChannel = echo.private(channelName)
    userChannel
      .notification(handleIncomingNotification)
      .listen(".NotificationCreated", handleIncomingNotification)
      .listen("NotificationCreated", handleIncomingNotification)
      .listen(".notification.created", handleIncomingNotification)

    // Canal alternativo por si en Laravel se definió 'users.{id}'
    const fallbackChannel = echo.private(fallbackChannelName)
    fallbackChannel
      .notification(handleIncomingNotification)
      .listen(".NotificationCreated", handleIncomingNotification)
      .listen("NotificationCreated", handleIncomingNotification)

    return () => {
      echo.leave(channelName)
      echo.leave(fallbackChannelName)
    }
  }, [enabled, user?.id, queryClient])
}
