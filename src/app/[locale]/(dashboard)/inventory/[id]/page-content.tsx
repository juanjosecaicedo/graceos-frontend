"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { InventoryDetailContent } from "@/modules/inventories/components/inventory-detail-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

interface Props {
  params: Promise<{ id: string }>;
}

export default function InventoryDetailPage({ params }: Props) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/inventory", label: t("inventories.title") },
        { label: t("inventories.detail.breadcrumb") },
      ]}
      permission_view={PERMISSIONS.INVENTORY.VIEW}
      title={t("inventories.detail.title")}
      description={t("inventories.detail.description")}
      backUrl="/inventory"
    >
      <InventoryDetailContent inventoryId={id} />
    </LayoutPage>
  );
}
