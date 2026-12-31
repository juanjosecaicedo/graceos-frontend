"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LibraryContent } from "@/modules/sermons/components/library-content";
import { LayoutPage } from "../layoutPage";

export default function SermonsPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.SERMONS.VIEW}
      breadcrumbs={[{ label: t("sermons.title"), href: "/sermons" }]}
      hideHeader
    >
      <LibraryContent />
    </LayoutPage>
  );
}
