"use client"

import { useEffect } from "react"
import { ToastStack, ToastStackProvider, useToastStack } from "@/components/arc/toast-stack/toast-stack"
import { useTranslation } from "@/context/i18n-context"
import { connectToastStack } from "@/lib/toast/store"
import styles from "./toaster.module.css"

function ToastBridge() {
  const { toast, update, dismiss } = useToastStack()

  // Las tres funciones pertenecen al store y no cambian entre renders
  useEffect(() => connectToastStack({ toast, update, dismiss }), [toast, update, dismiss])

  return null
}

export function AppToaster() {
  const { t } = useTranslation()
  const labels = {
    success: t("toast.types.success"),
    info: t("toast.types.info"),
    warning: t("toast.types.warning"),
    error: t("toast.types.error"),
    loading: t("toast.types.loading"),
  }

  return (
    <ToastStackProvider>
      <ToastBridge />
      <ToastStack
        position="bottom-right"
        className={styles.tokens}
        label={t("toast.region")}
        dismissLabel={t("toast.dismiss")}
        typeLabels={labels}
      />
    </ToastStackProvider>
  )
}
