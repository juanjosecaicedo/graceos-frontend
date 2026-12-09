import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

// DashboardShell omits children on SSR while client auth resolves, preventing segment validation.
export const instant = false;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("teams.create.title", {}, locale),
  };
}

export default function Page() {
  return <PageContent />;
}
