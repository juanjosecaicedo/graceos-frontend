'use client'

import {PERMISSIONS} from "@/lib/permissions";
import {LayoutPage} from "@/app/(dashboard)/layoutPage";
import {useFolderBreadcrumbs} from "@/modules/storage-manager/hooks/useFolderQueries";
import {useSearchParams} from "next/navigation";
import {Button} from "@/components/ui/button";
import {Upload} from "lucide-react";
import {CreateFolderDialog} from "@/modules/storage-manager/components/create-folder-dialog";
import {FileList} from "@/modules/storage-manager/components/file-list";

export default function StorageManagerPage() {
  const searchParams = useSearchParams();
  const folderId = searchParams.get('id') || undefined;

  const {data: folderPath} = useFolderBreadcrumbs(folderId)

  const breadcrumbs = [
    {label: 'Inicio', href: '/storage-manager'},
  ]

  if (folderPath) {
    breadcrumbs.push(...folderPath)
  }

  return (
    <LayoutPage
      permission_view={PERMISSIONS.FOLDERS.VIEW}
      breadcrumbs={breadcrumbs}
      title="Carpetas"
      description="Gestión carpetas y archivos"
    >
      <div className="flex justify-end">
        <div className="flex justify-end gap-2">
          <CreateFolderDialog/>
          <Button>
            <Upload className="h-4 w-4 mr-2"/>
            Subir Archivos
          </Button>
        </div>
      </div>
      <FileList folderId={folderId}/>
    </LayoutPage>
  )
}