'use client';

import { Suspense } from "react";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { StorageProvider, useStorage } from "@/modules/storage-manager/context/storage-context";
import { StorageManagerLayout } from "@/modules/storage-manager/components/manager/storage-manager";
import { StorageActions } from "@/modules/storage-manager/components/manager/storage-actions";

function StorageManagerContent() {
  const { t, locale } = useTranslation();
  const { path } = useStorage();
  const base = `/${locale}/storage-manager`;
  const breadcrumbs = [
    { label: t("storage_manager.title"), href: base },
    ...path.segments.map((s) => ({ label: s.name, href: `${base}?id=${s.id}` })),
  ];

  return (
    <LayoutPage
      permission_view={PERMISSIONS.FOLDERS.VIEW}
      breadcrumbs={breadcrumbs}
      title={t("storage_manager.title")}
      description={t("storage_manager.description")}
      toolbar={<StorageActions />}
    >
      <StorageManagerLayout />
    </LayoutPage>
  );
}

export default function StorageManagerPage() {
  return (
    <Suspense fallback={null}>
      <StorageProvider>
        <StorageManagerContent />
      </StorageProvider>
    </Suspense>
  );
}
