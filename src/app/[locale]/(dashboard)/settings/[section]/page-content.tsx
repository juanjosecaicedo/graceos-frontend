"use client";

import { notFound, useParams } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { findSettingsSection, settingsSectionPath, DEFAULT_SETTINGS_SECTION } from "@/modules/settings/config/settings-sections";
import { SettingsShell } from "@/modules/settings/components/layout/settings-shell";

export default function SettingsSectionPage() {
  const { t } = useTranslation();
  const section = findSettingsSection(useParams().section as string);
  if (!section) notFound();

  return (
    <LayoutPage
      permission_view={section.permission ?? PERMISSIONS.SETTINGS.VIEW}
      allowSystem={section.allowSystem}
      title={t(`settings.sections.${section.key}.title`)}
      description={t(`settings.sections.${section.key}.description`)}
      breadcrumbs={[
        { href: settingsSectionPath(DEFAULT_SETTINGS_SECTION), label: t("settings.page_title") },
        { label: t(`settings.sections.${section.key}.title`) },
      ]}
      docsUrl="/docs/configuracion"
    >
      <SettingsShell section={section.slug} />
    </LayoutPage>
  );
}
