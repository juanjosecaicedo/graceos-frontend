"use client";

import { InventoriesContent } from "@/modules/inventories/components/inventories-content";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function InventoryPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[{ label: t("inventories.title") }]}
      permission_view={PERMISSIONS.INVENTORY.VIEW}
      title={t("inventories.title")}
      description={t("inventories.description")}
    >
      <InventoriesContent />
    </LayoutPage>
  );
}
