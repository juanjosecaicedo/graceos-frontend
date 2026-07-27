"use client"

import Image from "next/image"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { CheckCircle2 } from "lucide-react"
import logo from "@/app/favicon-32x32.png"
import { env } from "process"
import Link from "next/link"

export default function AuthLayout({
  title,
  description = "login.description",
  children,
}: {
  title: string
  description?: string
  children?: React.ReactNode
}) {
  const { get } = useSettings()
  const { t } = useTranslation()

  const banner = get<string | null>("app_banner")
  const appName = get<string>("app_name") || "GraceOS"
  const appLogo = get<string | null>("app_logo")

  const hasBanner = banner && !banner.includes("placeholder")
  const features = t("login.panel_features") as unknown as string[]

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* ── Left: Form Panel ── */}
      <div className="flex min-h-dvh flex-col px-6 py-10 lg:px-14">
        {/* Brand header */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-sm">
            {appLogo ? (
              <Image src={appLogo} alt={appName} width={20} height={20} unoptimized className="h-5 w-5 object-contain" />
            ) : (
              <Image src={logo} alt={appName} className="w-10" />
            )}
          </div>
          <span className="text-sm font-semibold tracking-tight">{appName}</span>
        </div>

        {/* Centered form */}
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t(title)}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t(description)}
            </p>
            <div className="mt-8">{children}</div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap justify-center gap-2 w-full items-center text-xs">
          <p className="text-center  text-muted-foreground">
            © {new Date().getFullYear()} {appName} ─
          </p>
          {process.env.APP_WEBSITE_URL ? (
            <div className="font-bold">
              Powered by  <Link href={process.env.APP_WEBSITE_URL} target="_blank" className="text-center text-xs text-primary">
                {process.env.APP_FOUNDER}
              </Link>
            </div>
          ) : (
            <div className="font-bold">
              Powered by {process.env.APP_FOUNDER}
            </div>
          )}

        </div>
      </div>

      {/* ── Right: Visual Panel ── */}
      <div className="relative hidden overflow-hidden lg:flex">
        {/* Background: image or gradient fallback */}
        {hasBanner ? (
          <>
            <Image
              src={banner!}
              alt=""
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-[hsl(106,50%,24%)] to-[hsl(140,45%,15%)]">
            {/* Decorative orbs */}
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
            <div className="absolute right-1/4 top-1/2 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
            {/* Subtle grid pattern */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "linear-gradient(hsl(0 0% 100%) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
          </div>
        )}

        {/* Content overlay */}
        <div className="relative z-10 flex w-full flex-col justify-between p-12 text-white">
          {/* Top: app name repeated for brand reinforcement */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm ring-1 ring-white/30">
              {appLogo ? (
                <Image src={appLogo} alt={appName} width={20} height={20} unoptimized className="h-5 w-5 object-contain" />
              ) : (
                <Image src={logo} alt={appName} className="w-10" />
              )}
            </div>
            <span className="text-sm font-semibold text-white/90">{appName}</span>
          </div>

          {/* Bottom: quote + features */}
          <div className="space-y-8">
            <blockquote>
              <p className="text-2xl font-semibold leading-snug tracking-tight">
                &ldquo;{t("login.panel_quote")}&rdquo;
              </p>
            </blockquote>

            {Array.isArray(features) && features.length > 0 && (
              <ul className="space-y-2.5">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-sm text-white/80">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-white/60" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
