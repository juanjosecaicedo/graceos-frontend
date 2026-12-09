"use client"

import type { FieldValues, UseFormReturn } from "react-hook-form"
import { useTranslation } from "@/context/i18n-context"
import { useReportUnsaved } from "../context/settings-unsaved-context"

/**
 * Lists the changed fields of a settings form by their translated label
 * and keeps the page-wide "unsaved changes" flag in sync.
 */
export function useFormChanges<T extends FieldValues>(
  form: UseFormReturn<T>,
  labels: Partial<Record<keyof T, string>>,
) {
  const { t } = useTranslation()
  const dirtyFields = form.formState.dirtyFields as Record<string, unknown>
  const changed = Object.keys(dirtyFields).filter((key) => Boolean(dirtyFields[key]))

  useReportUnsaved(changed.length > 0)

  return {
    count: changed.length,
    names: changed.map((key) => {
      const labelKey = labels[key as keyof T]
      return labelKey ? t(labelKey) : key
    }),
  }
}
