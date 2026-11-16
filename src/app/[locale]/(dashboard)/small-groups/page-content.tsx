"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import SmallGroupsContent from "@/modules/small-groups/components/small-groups-content";

export default function SmallGroupsPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("small_groups.title")}
      description={t("small_groups.description")}
      permission_view={PERMISSIONS.SMALL_GROUPS.VIEW}
      breadcrumbs={[
        { label: t("small_groups.list.breadcrumb"), href: "/small-groups" },
      ]}
    >
      <SmallGroupsContent />
    </LayoutPage>
  );
}
