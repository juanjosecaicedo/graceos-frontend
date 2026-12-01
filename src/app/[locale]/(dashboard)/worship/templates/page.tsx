"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { TemplatesContent } from "@/modules/worship/components/templates/templates-content";
import { LayoutPage } from "../../layoutPage";

export default function WorshipTemplatesPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.templates.page_title")}
      description={t("worship.templates.page_description")}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.templates.page_title") },
      ]}
    >
      <TemplatesContent />
    </LayoutPage>
  );
}
