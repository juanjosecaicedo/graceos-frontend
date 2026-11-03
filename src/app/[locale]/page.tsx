import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { redirect } from "next/navigation"
import { locales } from "@/config/i18n"

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const instant = false


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("dashboard.title", {}, locale),
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  redirect(`/${locale}/dashboard`)
}
