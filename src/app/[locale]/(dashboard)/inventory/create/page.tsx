'use client';

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { InventoryCreateContent } from "@/modules/inventories/components/inventory-create-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function CreateInventoryPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/inventory", label: t("inventories.title") },
        { label: t("inventories.create_title") },
      ]}
      permission_view={PERMISSIONS.INVENTORY.CREATE}
      title={t("inventories.create_title")}
      description={t("inventories.create_description")}
      backUrl="/inventory"
    >
      <InventoryCreateContent />
    </LayoutPage>
  );
}
