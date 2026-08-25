"use client"

import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { notificationKeys } from "../types/notification-keys"
import type { NotificationData, NotificationsResult } from "../types"

interface UseNotificationsStreamOptions {
  enabled?: boolean
}

export function useNotificationsStream(options: UseNotificationsStreamOptions = {}) {
  const { enabled = true } = options
  const queryClient = useQueryClient()
  const eventSourceRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return
    }

    const eventSource = new EventSource("/api/notifications/stream")
    eventSourceRef.current = eventSource

    eventSource.addEventListener("open", (event: Event) => {
      try {
        const msgEvent = event as MessageEvent
        if (msgEvent.data) {
          const data = JSON.parse(msgEvent.data)
          console.log("SSE notificaciones conectado:", data)
        }
      } catch (e) {
        console.log("SSE notificaciones conectado")
      }
    })

    eventSource.addEventListener("notification", (event: MessageEvent) => {
      try {
        const rawPayload = JSON.parse(event.data)
        const itemData = rawPayload.attributes
          ? { id: rawPayload.id, ...rawPayload.attributes }
          : rawPayload.data?.attributes
            ? { id: rawPayload.data.id, ...rawPayload.data.attributes }
            : rawPayload

        const newNotification: NotificationData = {
          id: String(itemData.id ?? Date.now()),
          title: itemData.title || itemData.subject || "Nueva notificación",
          message: itemData.message || itemData.body || itemData.content || "",
          priority: itemData.priority ?? null,
          sender_id: itemData.sender_id ? String(itemData.sender_id) : null,
          group_id: itemData.group_id ? String(itemData.group_id) : null,
          read_at: itemData.read_at ?? null,
          type: itemData.type || "notification",
          source_id: itemData.source_id ? String(itemData.source_id) : null,
          notifiable_type: itemData.notifiable_type || "",
          created_at: itemData.created_at || new Date().toISOString(),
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
                readRate: updatedList.length > 0
                  ? Math.round(((updatedList.length - unread) / updatedList.length) * 100)
                  : 0,
              },
            }
          }
        )

        // Invalidar queries para sincronización completa en background
        queryClient.invalidateQueries({ queryKey: notificationKeys.all })

        // Notificar visualmente mediante Toast
        toast.info(newNotification.title, {
          description: newNotification.message,
          position: "top-right",
        })
      } catch (err) {
        console.error("Error al procesar evento SSE de notificación:", err)
      }
    })

    eventSource.addEventListener("ping", () => {
      // Evento de keep-alive emitido por Laravel cada 15 segundos
    })

    eventSource.onerror = (error) => {
      console.warn("Conexión SSE de notificaciones en reintento o desconectada", error)
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
    }
  }, [enabled, queryClient])
}
