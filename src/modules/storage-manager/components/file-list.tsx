'use client';

import { Folder, FileText, MoreVertical } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useFolderContents, useFolderDetails } from '../hooks/useFolderQueries';
import { AlertConfirm } from '@/components/alert-confirm';
import { useQueryClient } from '@tanstack/react-query';
import { foldersApi } from '@/modules/storage-manager/api/folders';
import { filesApi } from '@/modules/storage-manager/api/files';
import { RenameItemDialog } from '@/modules/storage-manager/components/rename-item-dialog';
import TableUpload from "@/modules/storage-manager/components/file-upload/table-upload";

interface FileListProps {
  folderId?: string;
}

type FolderItem = {
  type: 'folder';
  id: string;
  name: string;
  updated_at: string;
  size: null;
  color: string | null;
};

type FileItem = {
  type: 'file';
  id: string;
  name: string;
  updated_at: string;
  size: number;
  color: null;
};

type Item = FolderItem | FileItem;

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const diff = Date.now() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return 'hace unos segundos';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `hace ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `hace ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `hace ${days} días`;
    return date.toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function FileList({ folderId }: FileListProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const queryClient = useQueryClient();

  const { data: foldersData, isLoading: foldersLoading } = useFolderContents(folderId);
  const { data: folderDetails, isLoading: detailsLoading } = useFolderDetails(folderId);

  const isLoading = foldersLoading || (!!folderId && detailsLoading);

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<Item | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameTarget, setRenameTarget] = React.useState<Item | null>(null);
  const [renaming, setRenaming] = React.useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleFolderClick = (id: string) => {
    router.push(`/${locale}/storage-manager?id=${id}`);
  };

  // Subfolders from useFolderContents (children of current folder)
  const subfolderItems: FolderItem[] = (foldersData?.data || []).map(folder => ({
    type: 'folder' as const,
    id: folder.id,
    name: folder.attributes.name,
    updated_at: folder.attributes.updated_at,
    size: null,
    color: folder.attributes.color,
  }));

  // Files from useFolderDetails (files belonging to the current folder)
  const folderAttr = (folderDetails as any)?.data?.attributes;
  const fileItems: FileItem[] = (folderAttr?.files || []).map((file: any) => ({
    type: 'file' as const,
    id: file.id,
    name: file.attributes.name,
    updated_at: file.attributes.updated_at,
    size: file.attributes.size,
    color: null,
  }));

  const items: Item[] = [...subfolderItems, ...fileItems];

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['folder-contents', folderId] }),
      queryClient.invalidateQueries({ queryKey: ['folder-details', folderId] }),
    ]);
  };

  const onRename = (item: Item) => {
    setRenameTarget(item);
    setRenameOpen(true);
  };

  const submitRename = async (newName: string) => {
    if (!renameTarget) return;
    setRenaming(true);
    try {
      const trimmed = newName.trim();
      if (!trimmed || trimmed === renameTarget.name) {
        setRenameOpen(false);
        setRenameTarget(null);
        return;
      }
      if (renameTarget.type === 'folder') {
        await foldersApi.update(renameTarget.id, { name: trimmed });
      } else {
        await filesApi.update(renameTarget.id, { name: trimmed });
      }
      await refresh();
      setRenameOpen(false);
      setRenameTarget(null);
    } catch (e) {
      console.error('Error al renombrar', e);
    } finally {
      setRenaming(false);
    }
  };

  const requestDelete = (item: Item) => {
    setSelectedItem(item);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedItem) return;
    setDeleting(true);
    try {
      if (selectedItem.type === 'folder') {
        await foldersApi.delete(selectedItem.id);
      } else {
        await filesApi.delete(selectedItem.id);
      }
      setConfirmOpen(false);
      setSelectedItem(null);
      await refresh();
    } catch (e) {
      console.error('Error al eliminar', e);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (deleting) return;
    setConfirmOpen(false);
    setSelectedItem(null);
  };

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
        {items.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Esta carpeta está vacía
          </div>
        )}
        {items.map((item) => (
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
                  style={{ color: item.color || '#3b82f6' }}
                />
              ) : (
                <FileText className="h-5 w-5 text-gray-500 flex-shrink-0" />
              )}
              <span className="font-medium truncate">{item.name}</span>
            </div>

            {/* Fecha */}
            <div className="text-sm text-muted-foreground">
              {formatDate(item.updated_at)}
            </div>

            {/* Tamaño */}
            <div className="text-sm text-muted-foreground">
              {item.size ? formatFileSize(item.size) : '-'}
            </div>

            {/* Acciones */}
            <div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="transition-opacity">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onRename(item)}>Renombrar</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={() => requestDelete(item)}>
                    Eliminar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>

      {folderId && (
        <div className="mt-2 px-2">
          <TableUpload folderId={folderId} />
        </div>
      )}

      <RenameItemDialog
        open={renameOpen}
        onOpenChange={(open) => {
          setRenameOpen(open);
          if (!open && !renaming) setRenameTarget(null);
        }}
        defaultValue={renameTarget?.name || ''}
        title={renameTarget ? `Renombrar ${renameTarget.type === 'folder' ? 'carpeta' : 'archivo'}` : 'Renombrar'}
        description={renameTarget ? `Ingresa el nuevo nombre para "${renameTarget.name}".` : 'Ingresa el nuevo nombre.'}
        loading={renaming}
        onSubmit={submitRename}
      />

      <AlertConfirm
        open={confirmOpen}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        title={selectedItem ? `Eliminar ${selectedItem.type === 'folder' ? 'carpeta' : 'archivo'}` : 'Confirmar eliminación'}
        message={selectedItem ? `¿Seguro que deseas eliminar "${selectedItem.name}"? Esta acción no se puede deshacer.` : ''}
        confirmText={deleting ? 'Eliminando...' : 'Eliminar'}
        cancelText="Cancelar"
      />
    </div>
  );
}
