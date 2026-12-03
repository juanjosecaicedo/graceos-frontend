"use client"

import * as React from "react"
import { I18nProvider } from "@/context/i18n-context"
import type { Dictionary } from "@/lib/i18n-core/load-dictionary"
import { QueryProvider } from "@/components/providers/query-provider"
import GlobalProgressBar from "@/components/global-progress-bar"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SessionProvider } from "next-auth/react"
import { AuthProvider } from "@/context/auth-context"
import { SettingsProvider } from "@/context/settings-context"
import { AppToaster } from "@/components/toaster/app-toaster"
import { PwaInstallPrompt } from "@/components/pwa/pwa-install-prompt"

interface AppProvidersProps {
  children: React.ReactNode
  locale: string
  dictionary: Dictionary
}

export function AppProviders({
  children,
  locale,
  dictionary,
}: AppProvidersProps) {
  return (
    <I18nProvider locale={locale} dictionary={dictionary}>
      <QueryProvider>
        <GlobalProgressBar />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SessionProvider>
              <AuthProvider>
                <SettingsProvider>{children}</SettingsProvider>
                <PwaInstallPrompt />
                <AppToaster />
              </AuthProvider>
            </SessionProvider>
          </TooltipProvider>
        </ThemeProvider>
      </QueryProvider>
    </I18nProvider>
  )
}
