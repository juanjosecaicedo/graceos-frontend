import type React from "react"
import type { Metadata } from "next"
import '@fontsource-variable/inter'
import "../globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { SessionProvider } from "next-auth/react"
import { AuthProvider } from "@/context/auth-context"
import { SettingsProvider } from "@/context/settings-context";
import { ClientOnly } from "@/components/ui/client-only";
import { QueryProvider } from "@/components/providers/query-provider";
import { I18nProvider } from "@/context/i18n-context";
import { getDictionary } from "@/lib/i18n";
import { TooltipProvider } from "@/components/ui/tooltip"
import { locales } from "@/config/i18n"
import { GlobalProgressBar } from "@/components/global-progress-bar"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  title: "Sistema de Administración de Iglesia",
  description: "Sistema completo para la gestión de iglesias",
  generator: 'graceos.app',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: 'https://graceos.app/',
  }
}

export default async function RootLayout(
  {
    children,
    params
  }: {
    children: React.ReactNode
    params: Promise<{ locale: string }>
  }) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      {/* rendering-hydration-no-flicker: apply primary color before hydration to avoid flash */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
            var hex=(localStorage.getItem('app_primary_color_v1')||'#32832d').replace('#','').slice(0,6);
            var r=parseInt(hex.slice(0,2),16)/255,g=parseInt(hex.slice(2,4),16)/255,b=parseInt(hex.slice(4,6),16)/255;
            var max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,h=0,s=0,l=(max+min)/2;
            if(d!==0){s=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d+(g<b?6:0))/6;break;case g:h=((b-r)/d+2)/6;break;case b:h=((r-g)/d+4)/6;break;}}
            var p=Math.round(h*360)+' '+Math.round(s*100)+'% '+Math.round(l*100)+'%';
            var lum=0.299*parseInt(hex.slice(0,2),16)+0.587*parseInt(hex.slice(2,4),16)+0.114*parseInt(hex.slice(4,6),16);
            var fg=lum>127?'0 0% 10%':'0 0% 98%';
            var el=document.documentElement;
            el.style.setProperty('--primary',p);
            el.style.setProperty('--primary-foreground',fg);
            el.style.setProperty('--ring',p);
            el.style.setProperty('--secondary-foreground',p);
            el.style.setProperty('--accent-foreground',p);
          }catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ClientOnly>
          <I18nProvider locale={locale} dictionary={dictionary}>
            <QueryProvider>
              <GlobalProgressBar />
              <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                <TooltipProvider>
                  <SessionProvider>
                    <AuthProvider>
                      <SettingsProvider>
                        {children}
                      </SettingsProvider>
                      <Toaster />
                      <Sonner />
                    </AuthProvider>
                  </SessionProvider>
                </TooltipProvider>
              </ThemeProvider>
            </QueryProvider>
          </I18nProvider>
        </ClientOnly>
      </body>
    </html>
  )
}
