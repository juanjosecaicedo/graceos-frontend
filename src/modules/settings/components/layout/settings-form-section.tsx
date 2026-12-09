"use client"

import type { ReactNode } from "react"
import type { FieldValues, UseFormReturn } from "react-hook-form"
import { useFormChanges } from "../../hooks/useFormChanges"
import { SettingsSaveBar } from "./settings-save-bar"

interface Props<T extends FieldValues> {
  form: UseFormReturn<T>
  /** Translation key of each field's label, used to list what changed. */
  labels: Partial<Record<keyof T, string>>
  onSubmit: (data: T) => Promise<void>
  children: ReactNode
}

/** Wraps a settings form: its cards plus the "unsaved changes" bar that saves or discards them. */
export function SettingsFormSection<T extends FieldValues>({ form, labels, onSubmit, children }: Props<T>) {
  const { count, names } = useFormChanges(form, labels)

  const save = form.handleSubmit(async (data) => {
    await onSubmit(data)
    form.reset(data)
  })

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      {children}
      <SettingsSaveBar
        count={count}
        names={names}
        saving={form.formState.isSubmitting}
        onDiscard={() => form.reset()}
        onSave={save}
      />
    </form>
  )
}
