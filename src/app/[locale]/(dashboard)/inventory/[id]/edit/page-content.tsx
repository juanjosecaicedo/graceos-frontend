'use client';

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { InventoryEditContent } from "@/modules/inventories/components/inventory-edit-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

interface EditInventoryPageProps {
  params: Promise<{ id: string }>;
}

export default function EditInventoryPage({ params }: EditInventoryPageProps) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/inventory", label: t("inventories.title") },
        { label: t("inventories.edit_title") },
      ]}
      permission_view={PERMISSIONS.INVENTORY.EDIT}
      title={t("inventories.edit_title")}
      description={t("inventories.edit_description")}
      backUrl="/inventory"
    >
      <InventoryEditContent id={id} />
    </LayoutPage>
  );
}
