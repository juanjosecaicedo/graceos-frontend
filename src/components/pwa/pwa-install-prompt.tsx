"use client"

import { Download, Share, Smartphone, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { usePwaInstall } from "@/hooks/use-pwa-install"

const APP_NAME = process.env.NEXT_APP_NAME || "GraceOS"

export function PwaInstallPrompt() {
  const { t } = useTranslation()
  const {
    canShowBanner,
    canInstallDirectly,
    isIOS,
    installApp,
    dismissPrompt,
  } = usePwaInstall()

  if (!canShowBanner) return null

  const title = t("pwa.install.title", { appName: APP_NAME })

  return (
    <div
      role="region"
      aria-label={title}
      className="fixed bottom-4 right-4 left-4 z-50 mx-auto max-w-md rounded-xl border bg-card p-4 text-card-foreground shadow-lg sm:left-auto"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Smartphone className="size-5" />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold leading-none">{title}</p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-6 shrink-0 -mr-1 -mt-1"
              onClick={dismissPrompt}
              aria-label={t("pwa.install.dismiss")}
            >
              <X className="size-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {isIOS && !canInstallDirectly
              ? t("pwa.install.ios_instructions", { appName: APP_NAME })
              : t("pwa.install.description")}
          </p>
          {isIOS && !canInstallDirectly ? (
            <div className="flex items-center gap-1.5 pt-1 text-xs font-medium text-primary">
              <Share className="size-3.5" />
              <span>{t("pwa.install.ios_step")}</span>
            </div>
          ) : (
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={dismissPrompt}
              >
                {t("pwa.install.later")}
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                onClick={installApp}
              >
                <Download className="size-3.5" />
                {t("pwa.install.button")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
