import type React from "react"
import type {Metadata} from "next"
import {Inter} from "next/font/google"
import "./globals.css"
import {ThemeProvider} from "@/components/theme-provider"
import {Toaster} from "@/components/ui/toaster"
import {Toaster as Sonner} from "@/components/ui/sonner"
import {AuthProvider} from "@/context/auth-context"
import {SettingsProvider} from "@/context/settings-context";
import {ClientOnly} from "@/components/ui/client-only";
import {QueryProvider} from "@/components/providers/query-provider";

const inter = Inter({subsets: ["latin"]})

export const metadata: Metadata = {
  title: "Sistema de Administración de Iglesia",
  description: "Sistema completo para la gestión de iglesias",
  generator: 'goline.com.co',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: 'https://goline.com.co/',
  }
}

export default function RootLayout(
  {
    children,
  }: {
    children: React.ReactNode
  }) {
  return (
    <html lang="es" suppressHydrationWarning>
    <body className={inter.className} suppressHydrationWarning>
    <ClientOnly>
      <QueryProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <SettingsProvider>
              {children}
            </SettingsProvider>
            <Toaster/>
            <Sonner/>
          </AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    </ClientOnly>
    </body>
    </html>
  )
}