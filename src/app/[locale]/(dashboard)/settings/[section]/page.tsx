import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { findSettingsSection } from "@/modules/settings/config/settings-sections";
import PageContent from "./page-content";

type PageProps = {
  params: Promise<{ locale: string; section: string }>;
};

// DashboardShell omits children on SSR while client auth resolves, preventing segment validation.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, section } = await params;
  const found = findSettingsSection(section);
  const title = await __("settings.page_title", {}, locale);

  return {
    title: found ? `${await __(`settings.sections.${found.key}.title`, {}, locale)} · ${title}` : title,
  };
}

export default function Page() {
  return <PageContent />;
}
