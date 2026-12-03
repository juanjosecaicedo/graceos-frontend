"use client";

import Image from "next/image";
import { useSettings } from "@/context/settings-context";
import { useTranslation } from "@/context/i18n-context";
import {
  CheckCircle2,
  Globe,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  CalendarCheck,
} from "lucide-react";
import logo from "@/app/favicon-32x32.png";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export default function AuthLayout({
  title,
  description = "login.description",
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  const { get } = useSettings();
  const { t, locale } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  const banner = get<string | null>("app_banner");
  const appName = get<string>("app_name") || "GraceOS";
  const appLogo = get<string | null>("app_logo");

  const hasBanner = banner && !banner.includes("placeholder");
  const features = [
    t("login.panel_features.members"),
    t("login.panel_features.finances"),
    t("login.panel_features.events"),
  ];

  const handleLanguageChange = (newLocale: string) => {
    if (newLocale === locale) return;
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath);
  };

  const featureIcons = [
    <Users key="users" className="h-4 w-4 text-emerald-400" />,
    <Wallet key="wallet" className="h-4 w-4 text-emerald-400" />,
    <CalendarCheck key="calendar" className="h-4 w-4 text-emerald-400" />,
  ];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="min-h-dvh w-full bg-background lg:grid lg:grid-cols-12 overflow-x-hidden">
      {/* ── Left: Form Panel (5 cols on lg) ── */}
      <div className="flex min-h-dvh flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-5 xl:col-span-5 lg:px-12">
        {/* Brand header & Language Switcher */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-2 ring-1 ring-primary/20 shadow-xs">
              {appLogo ? (
                <Image
                  src={appLogo}
                  alt={appName}
                  width={24}
                  height={24}
                  unoptimized
                  className="h-6 w-6 object-contain"
                />
              ) : (
                <Image
                  src={logo}
                  alt={appName}
                  className="w-6 h-6 object-contain"
                />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground">
                {appName}
              </span>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                {t("auth_common.secure_connection")}
              </span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 gap-1.5 px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <Globe className="h-3.5 w-3.5" />
                <span className="uppercase">{locale}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem
                onClick={() => handleLanguageChange("es")}
                className="cursor-pointer text-xs font-medium"
              >
                🇪🇸 {t("auth_common.spanish")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleLanguageChange("en")}
                className="cursor-pointer text-xs font-medium"
              >
                🇺🇸 {t("auth_common.english")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Centered form container */}
        <div className="my-auto flex flex-col justify-center py-8">
          <div className="mx-auto w-full max-w-sm sm:max-w-md">
            <div className="mb-6 space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {t(title)}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t(description)}
              </p>
            </div>

            {/* Form content */}
            <div className="rounded-2xl border border-border/50 bg-card/60 p-6 sm:p-8 shadow-xs backdrop-blur-xs">
              {children}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-center gap-2 pt-6 border-t border-border/40 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center gap-1">
            <span>
              © {currentYear} {appName}.
            </span>
            {process.env.APP_WEBSITE_URL ? (
              <span className="font-medium">
                Powered by{" "}
                <Link
                  href={process.env.APP_WEBSITE_URL}
                  target="_blank"
                  className="font-semibold text-primary hover:underline transition-all"
                >
                  {process.env.APP_FOUNDER || "GraceOS"}
                </Link>
              </span>
            ) : (
              <span className="font-medium">
                Powered by {process.env.APP_FOUNDER || "GraceOS"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Right: Visual Panel (7 cols on lg) ── */}
      <div className="relative hidden overflow-hidden lg:col-span-7 xl:col-span-7 lg:flex">
        {/* Background: image or rich ambient gradient */}
        {hasBanner ? (
          <>
            <Image
              src={banner!}
              alt=""
              fill
              className="object-cover"
              priority
            />
            {/* Dark gradient scrims for perfect text contrast regardless of photo brightness */}
            <div className="absolute inset-0 bg-slate-950/45" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/30" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-slate-900 to-zinc-950">
            {/* Ambient light floating glows */}
            <div className="absolute -right-24 -top-24 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
            <div className="absolute -bottom-24 -left-24 h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-[120px]" />
            <div className="absolute right-1/3 top-1/2 h-[350px] w-[350px] -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />

            {/* Subtle grid mesh overlay */}
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.2) 1px, transparent 0)",
                backgroundSize: "32px 32px",
              }}
            />
          </div>
        )}

        {/* Content overlay inside visual panel */}
        <div className="relative z-10 flex w-full flex-col justify-between p-12 lg:p-16 text-white">
          {/* Top badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/60 backdrop-blur-md ring-1 ring-white/20 shadow-xl">
              {appLogo ? (
                <Image
                  src={appLogo}
                  alt={appName}
                  width={26}
                  height={26}
                  unoptimized
                  className="h-6 w-6 object-contain"
                />
              ) : (
                <Image
                  src={logo}
                  alt={appName}
                  className="w-6 h-6 object-contain"
                />
              )}
            </div>
            <div className="rounded-xl bg-slate-950/40 backdrop-blur-md px-3 py-1.5 ring-1 ring-white/10">
              <span className="text-base font-bold text-white tracking-tight">
                {appName}
              </span>
              <span className="block text-[11px] text-white/80 font-medium">
                Ecosistema Eclesiástico
              </span>
            </div>
          </div>

          {/* Center/Bottom content card */}
          <div className="space-y-6 max-w-xl">
            {/* Quote Box */}
            <div className="rounded-2xl border border-white/20 bg-slate-950/65 p-7 backdrop-blur-xl shadow-2xl space-y-3.5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-4 w-4" />
                <span>Gestión Integral</span>
              </div>
              <blockquote className="text-xl lg:text-2xl font-semibold leading-relaxed text-white drop-shadow-xs">
                &ldquo;{t("login.panel_quote")}&rdquo;
              </blockquote>
            </div>

            {/* Feature list */}
            {features.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {features.map((feature, idx) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/55 p-3.5 backdrop-blur-md shadow-lg transition-all hover:bg-slate-950/75"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/25 ring-1 ring-emerald-400/40">
                      {featureIcons[idx % featureIcons.length] || (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <span className="text-xs font-semibold text-white/95 leading-tight">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
