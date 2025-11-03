// modules/storage-manager/components/file-list.tsx
'use client';

import {Folder, FileText, MoreVertical} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {formatDistanceToNow} from 'date-fns';
import {es} from 'date-fns/locale';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {Button} from '@/components/ui/button';
import {useFolderContents} from '../hooks/useFolderQueries'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {CreateFolderDialog} from "@/modules/storage-manager/components/create-folder-dialog";

interface FileListProps {
  folderId?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function FileList({folderId}: FileListProps) {
  const router = useRouter();
  const {data, isLoading} = useFolderContents(folderId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleFolderClick = (id: number) => {
    router.push(`/storage-manager?id=${id}`);
  };

  const items = [
    ...(data?.folders.data || []).map(folder => ({
      type: 'folder' as const,
      id: folder.id,
      name: folder.name,
      updatedAt: folder.updatedAt,
      size: null,
      color: folder.color,
    })),
    ...(data?.files.data || []).map(file => ({
      type: 'file' as const,
      id: file.id,
      name: file.name,
      size: file.size,
      updatedAt: file.updatedAt,
      extension: file.fileExtension,
    })),
  ];

  return (
    <div className="border rounded-lg overflow-hidden bg-card">
      {/* Header */}
      <div className="grid grid-cols-[1fr,200px,150px,50px] gap-4 p-4 border-b bg-muted/50 font-medium text-sm">
        <div>Nombre</div>
        <div>Fecha Modificada</div>
        <div>Tamaño</div>
        <div></div>
      </div>

      {/* Content */}
      <div className="divide-y">
        {items.length === 0 ? (
          <>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Folder className="h-12 w-12" />
                </EmptyMedia>
                <EmptyTitle>No hay nada</EmptyTitle>
                <EmptyDescription>Esta carpeta está vacía</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <CreateFolderDialog />
              </EmptyContent>
            </Empty>
          </>
        ) : (
          items.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="grid grid-cols-[1fr,200px,150px,50px] gap-4 p-2 hover:bg-muted/50 transition-colors items-center group"
            >
              {/* Nombre */}
              <div
                className="flex items-center gap-3 cursor-pointer min-w-0"
                onClick={() => item.type === 'folder' && handleFolderClick(item.id)}
              >
                {item.type === 'folder' ? (
                  <Folder
                    className="h-5 w-5 flex-shrink-0"
                    style={{color: item.color || '#3b82f6'}}
                  />
                ) : (
                  <FileText className="h-5 w-5 text-gray-500 flex-shrink-0"/>
                )}
                <span className="font-medium truncate">{item.name}</span>
              </div>

              {/* Fecha */}
              <div className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(item.updatedAt), {
                  addSuffix: true,
                  locale: es,
                })}
              </div>

              {/* Tamaño */}
              <div className="text-sm text-muted-foreground">
                {item.size ? formatFileSize(item.size) : '-'}
              </div>

              {/* Acciones */}
              <div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className=" transition-opacity"
                    >
                      <MoreVertical className="h-4 w-4"/>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Renombrar</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}