"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed"
    platform: string
  }>
  prompt(): Promise<void>
}

const DISMISS_STORAGE_KEY = "graceos_pwa_install_dismissed_v1"
const subscribeNoop = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

export function usePwaInstall() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  )
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [installedNow, setInstalledNow] = useState(false)
  const [dismissedNow, setDismissedNow] = useState(false)

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {})
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const onAppInstalled = () => {
      setDeferredPrompt(null)
      setInstalledNow(true)
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt)
    window.addEventListener("appinstalled", onAppInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt)
      window.removeEventListener("appinstalled", onAppInstalled)
    }
  }, [])

  const isStandalone =
    !isClient ||
    installedNow ||
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)

  const isDismissed =
    !isClient ||
    dismissedNow ||
    sessionStorage.getItem(DISMISS_STORAGE_KEY) === "true"

  const isIOS =
    isClient &&
    /iPad|iPhone|iPod/.test(window.navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === "accepted") setDeferredPrompt(null)
  }, [deferredPrompt])

  const dismissPrompt = useCallback(() => {
    sessionStorage.setItem(DISMISS_STORAGE_KEY, "true")
    setDismissedNow(true)
  }, [])

  return {
    canShowBanner:
      !isStandalone && !isDismissed && (Boolean(deferredPrompt) || isIOS),
    canInstallDirectly: Boolean(deferredPrompt),
    isIOS,
    installApp,
    dismissPrompt,
  }
}
