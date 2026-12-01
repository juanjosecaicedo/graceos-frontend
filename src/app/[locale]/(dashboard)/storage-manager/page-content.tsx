'use client';

import { Suspense, useMemo } from "react";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useFolderBreadcrumbs } from "@/modules/storage-manager/hooks/useFolderQueries";
import { useSearchParams } from "next/navigation";
import { CreateFolderDialog } from "@/modules/storage-manager/components/create-folder-dialog";
import { FileList } from "@/modules/storage-manager/components/file-list";
import { useTranslation } from "@/context/i18n-context";

function StorageManagerContent() {
  const searchParams = useSearchParams();
  const folderId = searchParams.get('id') || undefined;
  const { t, locale } = useTranslation();

  const { data: folderPath } = useFolderBreadcrumbs(folderId);

  const breadcrumbs = useMemo(() => {
    const base = [{ label: t("storage_manager.home"), href: `/${locale}/storage-manager` }];
    if (folderPath) {
      base.push(
        ...folderPath.map((item) => ({
          ...item,
          href: item.href.startsWith(`/${locale}`) ? item.href : `/${locale}${item.href}`,
        }))
      );
    }
    return base;
  }, [folderPath, t, locale]);

  return (
    <LayoutPage
      permission_view={PERMISSIONS.FOLDERS.VIEW}
      breadcrumbs={breadcrumbs}
      title={t("storage_manager.title")}
      description={t("storage_manager.description")}
    >
      <div className="flex justify-end">
        <div className="flex justify-end gap-2">
          <CreateFolderDialog />
        </div>
      </div>
      <FileList folderId={folderId} />
    </LayoutPage>
  );
}

export default function StorageManagerPage() {
  return (
    <Suspense fallback={null}>
      <StorageManagerContent />
    </Suspense>
  );
}
