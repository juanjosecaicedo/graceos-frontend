'use client';

import { Folder, FileText, MoreVertical } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useFolderContents } from '../hooks/useFolderQueries'
import { AlertConfirm } from '@/components/alert-confirm';
import { useQueryClient } from '@tanstack/react-query';
import { foldersApi } from '@/modules/storage-manager/api/folders';
import { filesApi } from '@/modules/storage-manager/api/files';
import { RenameItemDialog } from '@/modules/storage-manager/components/rename-item-dialog';
import TableUpload from "@/modules/storage-manager/components/file-upload/table-upload";

interface FileListProps {
  folderId?: string;
}

type Item = {
  type: 'folder'; id: number; name: string; updatedAt: string | Date; size: null; color?: string | null
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function FileList({ folderId }: FileListProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const queryClient = useQueryClient();
  const { data, isLoading } = useFolderContents(folderId);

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

  const handleFolderClick = (id: number) => {
    router.push(`/${locale}/storage-manager?id=${id}`);
  };

  const items: Item[] = [
    ...(data?.folders.data || []).map(folder => ({
      type: 'folder' as const,
      id: folder.id,
      name: folder.name,
      updatedAt: folder.updatedAt,
      size: null,
      color: folder.color,
    })),
  ];

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['folder-contents', folderId] });
  }

  const onRename = (item: Item) => {
    setRenameTarget(item);
    setRenameOpen(true);
  }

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
      // let the dialog show its inline error via catch in component if desired
    } finally {
      setRenaming(false);
    }
  }

  const requestDelete = (item: Item) => {
    setSelectedItem(item);
    setConfirmOpen(true);
  }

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
  }

  const cancelDelete = () => {
    if (deleting) return; // avoid closing while in progress
    setConfirmOpen(false);
    setSelectedItem(null);
  }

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
                  style={{ color: (item as any).color || '#3b82f6' }}
                />
              ) : (
                <FileText className="h-5 w-5 text-gray-500 flex-shrink-0" />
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
              {item.size ? formatFileSize(item.size as number) : '-'}
            </div>

            {/* Acciones */}
            <div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="transition-opacity"
                  >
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
          setRenameOpen(open)
          if (!open && !renaming) {
            setRenameTarget(null)
          }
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
        cancelText={deleting ? 'Cancelar' : 'Cancelar'}
      />
    </div>
  );
}