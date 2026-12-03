import type { ToastType } from "@/components/arc/toast-stack/toast-stack"
import { nextToastId, run, show } from "./store"

export interface AppToastOptions {
  id?: string | number
  description?: string
  duration?: number
  action?: { label: string; onClick: () => void }
  /** Se ignora: la posición la define <AppToaster />. */
  position?: string
}

const create = (type: ToastType) => (title: string | undefined, options: AppToastOptions = {}) => {
  const { id, description, duration, action } = options
  const toastId = id === undefined ? nextToastId() : String(id)
  // Todas las claves van presentes para limpiar restos al reutilizar un id
  show({ id: toastId, type, title: title ?? "", description, duration, action })
  return toastId
}

/** API global de notificaciones sobre toast-stack. */
export const toast = Object.assign(create("info"), {
  success: create("success"),
  error: create("error"),
  info: create("info"),
  warning: create("warning"),
  loading: create("loading"),
  dismiss: (id?: string | number) =>
    run((stack) => stack.dismiss(id === undefined ? undefined : String(id))),
})
