import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "../globals.css";
import { cn } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n";
import { locales } from "@/config/i18n";
import { AppProviders } from "@/components/providers/app-providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema de Administración de Iglesia",
  description: "Sistema completo para la gestión de iglesias",
  generator: "graceos.app",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "https://graceos.app/",
  },
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <head>
        {/* rendering-hydration-no-flicker: apply primary color before hydration to avoid flash */}
        <Script
          id="theme-primary-color"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
            var hex=localStorage.getItem('app_primary_color_v1')||'#008236';
            if(!hex.startsWith('#'))hex='#'+hex;
            var clean=hex.replace('#','').slice(0,6);
            if(clean.length===6){
              var r=parseInt(clean.slice(0,2),16)/255;
              var g=parseInt(clean.slice(2,4),16)/255;
              var b=parseInt(clean.slice(4,6),16)/255;
              var toLinear=function(c){return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
              var lum=0.2126*toLinear(r)+0.7152*toLinear(g)+0.0722*toLinear(b);
              var fg=lum>0.4?'#0f172a':'#ffffff';
              var el=document.documentElement;
              el.style.setProperty('--primary',hex);
              el.style.setProperty('--primary-foreground',fg);
              el.style.setProperty('--ring',hex);
              el.style.setProperty('--sidebar-primary',hex);
              el.style.setProperty('--sidebar-primary-foreground',fg);
              el.style.setProperty('--sidebar-ring',hex);
            }
          }catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <AppProviders locale={locale} dictionary={dictionary}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
