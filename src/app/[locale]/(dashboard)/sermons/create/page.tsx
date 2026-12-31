"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SermonForm } from "@/modules/sermons/components/form/sermon-form";

export default function CreateSermonPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.SERMONS.CREATE}
      breadcrumbs={[
        { label: t("sermons.title"), href: "/sermons" },
        { label: t("sermons.form.create_heading") },
      ]}
      hideHeader
    >
      <SermonForm />
    </LayoutPage>
  );
}
