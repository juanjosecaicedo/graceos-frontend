"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SeriesForm } from "@/modules/sermons/components/series/series-form";

export default function CreateSeriesPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.SERMONS.CREATE}
      breadcrumbs={[
        { label: t("sermons.title"), href: "/sermons" },
        { label: t("sermons.tabs.series"), href: "/sermons?tab=series" },
        { label: t("sermons.series.create_heading") },
      ]}
      hideHeader
    >
      <SeriesForm />
    </LayoutPage>
  );
}
