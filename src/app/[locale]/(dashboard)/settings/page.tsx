import { redirect } from "next/navigation";
import { DEFAULT_SETTINGS_SECTION, settingsSectionPath } from "@/modules/settings/config/settings-sections";

type PageProps = {
  params: Promise<{ locale: string }>;
};

// Settings has no landing page: it opens on its first section.
export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  redirect(`/${locale}${settingsSectionPath(DEFAULT_SETTINGS_SECTION)}`);
}
