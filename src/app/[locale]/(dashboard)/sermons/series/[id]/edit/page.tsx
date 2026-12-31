"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { EditSeries } from "@/modules/sermons/components/series/edit-series";

export default function EditSeriesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.SERMONS.EDIT}
      breadcrumbs={[
        { label: t("sermons.title"), href: "/sermons" },
        { label: t("sermons.tabs.series"), href: "/sermons?tab=series" },
        { label: t("sermons.series.edit_heading") },
      ]}
      hideHeader
    >
      <EditSeries id={id} />
    </LayoutPage>
  );
}
