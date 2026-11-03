import type { Metadata } from "next";
import { locale } from "next/root-params";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

// DashboardShell omits children on SSR while client auth resolves, preventing segment validation.
export const instant = false;

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  const currentLocale = await locale();

  return {
    title: await __("members.detail.title", {}, currentLocale),
  };
}

export default function Page({ params }: PageProps) {
  return <PageContent params={params} />;
}
