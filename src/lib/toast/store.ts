import type { ToastOptions, ToastStackApi } from "@/components/arc/toast-stack/toast-stack"

type Command = (api: ToastStackApi) => void

let api: ToastStackApi | null = null
let pending: Command[] = []
let sequence = 0

export const nextToastId = () => `app-toast-${++sequence}`

/** Ejecuta sobre la pila montada o lo deja en cola hasta que exista. */
export function run(command: Command) {
  if (api) command(api)
  else if (typeof window !== "undefined") pending.push(command)
}

export function connectToastStack(next: ToastStackApi) {
  api = next
  pending.forEach((command) => command(next))
  pending = []
  return () => {
    api = null
  }
}

export const show = (options: ToastOptions & { id: string }) =>
  run((stack) => stack.toast(options))
