"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { recipientsApi } from "@/lib/api/recipients"
import type { NotificationRecipients, RecipientSegmentType } from "@/types/notifications"
import type { RecipientsPreviewPayload } from "@/lib/api/recipients"

export const recipientKeys = {
  all: ['recipients'] as const,
  catalog: (type: RecipientSegmentType) => ['recipients', 'catalog', type] as const,
  preview: (payload: RecipientsPreviewPayload) => ['recipients', 'preview', payload] as const,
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

const hasResolvableCriteria = (payload: RecipientsPreviewPayload) => {
  if (payload.mode === "local_church") return Boolean(payload.church_id)
  if (payload.mode !== "custom") return true
  return (payload.segments ?? []).some((segment) => segment.ids.length > 0)
}

/**
 * "local_church" is sized against the church selected in the form (the one that owns the
 * event/news), not the logged-in user's churches.
 */
const toPreviewPayload = (
  recipients: NotificationRecipients,
  churchId?: number | null,
): RecipientsPreviewPayload =>
  recipients.mode === "local_church"
    ? { mode: recipients.mode, church_id: churchId ?? null }
    : recipients

export const useRecipientsPreview = (
  recipients: NotificationRecipients,
  churchId?: number | null,
  options?: { enabled?: boolean },
) => {
  const debounced = useDebouncedValue(toPreviewPayload(recipients, churchId), 400)
  const enabled = (options?.enabled ?? true) && hasResolvableCriteria(debounced)

  return useQuery({
    queryKey: recipientKeys.preview(debounced),
    queryFn: () => recipientsApi.preview(debounced),
    enabled,
    placeholderData: (previous) => previous,
    meta: { errorMessage: 'Error al calcular el alcance de la notificación' },
  })
}
