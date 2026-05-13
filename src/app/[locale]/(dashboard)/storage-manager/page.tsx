'use client'

import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useFolderBreadcrumbs } from "@/modules/storage-manager/hooks/useFolderQueries";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { CreateFolderDialog } from "@/modules/storage-manager/components/create-folder-dialog";
import { FileList } from "@/modules/storage-manager/components/file-list";

export default function StorageManagerPage() {
  const searchParams = useSearchParams();
  const folderId = searchParams.get('id') || undefined;

  const { data: folderPath } = useFolderBreadcrumbs(folderId)

  const breadcrumbs = useMemo(() => {
    const base = [{ label: 'Inicio', href: '/storage-manager' }];
    if (folderPath) {
      base.push(...folderPath);
    }
    return base;
  }, [folderPath]);

  return (
    <LayoutPage
      permission_view={PERMISSIONS.FOLDERS.VIEW}
      breadcrumbs={breadcrumbs}
      title="Carpetas"
      description="Gestión carpetas y archivos"
    >
      <div className="flex justify-end">
        <div className="flex justify-end gap-2">
          <CreateFolderDialog />
        </div>
      </div>
      <FileList folderId={folderId} />
    </LayoutPage>
  )
}