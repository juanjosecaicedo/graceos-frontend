"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { recipientsApi } from "@/lib/api/recipients"
import type { NotificationRecipients, RecipientSegmentType } from "@/types/notifications"

export const recipientKeys = {
  all: ['recipients'] as const,
  catalog: (type: RecipientSegmentType) => ['recipients', 'catalog', type] as const,
  preview: (payload: NotificationRecipients) => ['recipients', 'preview', payload] as const,
}

export const useRecipientCatalog = (type: RecipientSegmentType, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: recipientKeys.catalog(type),
    queryFn: () => recipientsApi.getCatalog(type),
    staleTime: 5 * 60 * 1000,
    enabled: options?.enabled ?? true,
  })
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}

const hasResolvableCriteria = (payload: NotificationRecipients) => {
  if (payload.mode !== "custom") return true
  return (payload.segments ?? []).some((segment) => segment.ids.length > 0)
}

export const useRecipientsPreview = (payload: NotificationRecipients, options?: { enabled?: boolean }) => {
  const debounced = useDebouncedValue(payload, 400)
  const enabled = (options?.enabled ?? true) && hasResolvableCriteria(debounced)

  return useQuery({
    queryKey: recipientKeys.preview(debounced),
    queryFn: () => recipientsApi.preview(debounced),
    enabled,
    placeholderData: (previous) => previous,
    meta: { errorMessage: 'Error al calcular el alcance de la notificación' },
  })
}
