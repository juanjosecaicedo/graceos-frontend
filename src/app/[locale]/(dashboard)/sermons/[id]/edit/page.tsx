"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { EditSermon } from "@/modules/sermons/components/form/edit-sermon";

export default function EditSermonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.SERMONS.VIEW}
      breadcrumbs={[
        { label: t("sermons.title"), href: "/sermons" },
        { label: t("sermons.form.edit_heading") },
      ]}
      hideHeader
    >
      <EditSermon id={id} />
    </LayoutPage>
  );
}
