'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  formatBytes,
  useFileUpload,
  type FileMetadata,
  type FileWithPreview,
} from '@/hooks/use-file-upload';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  CloudUpload,
  Download,
  Eye,
  FileArchiveIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HeadphonesIcon,
  ImageIcon,
  RefreshCwIcon,
  Trash2,
  TriangleAlert,
  Upload,
  VideoIcon,
  Shield,
} from 'lucide-react';
import { AlertConfirm } from '@/components/alert-confirm';
import { filesApi } from '@/modules/storage-manager/api/files';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { useFolderDetails } from '@/modules/storage-manager/hooks/useFolderQueries';
import { FilePrivacyDialog } from '@/modules/storage-manager/components/file-upload/file-privacy-dialog';
import { FilePreviewDialog, type PreviewFile } from '@/modules/storage-manager/components/file-preview-dialog';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useChurchesFromField } from '@/modules/churches/hooks/useChurchesQueries';

interface FileUploadItem extends FileWithPreview {
  progress: number;
  status: 'queued' | 'uploading' | 'completed' | 'error';
  error?: string;
  s3Key?: string;
}

interface TableUploadProps {
  folderId?: string;
  maxFiles?: number;
  maxSize?: number;
  accept?: string;
  multiple?: boolean;
  className?: string;
  onFilesChange?: (files: FileWithPreview[]) => void;
}

export default function TableUpload(
  {
    folderId,
    maxFiles = 10,
    maxSize = 50 * 1024 * 1024, // 50MB
    accept = '*',
    multiple = true,
    className,
    onFilesChange,
  }: TableUploadProps) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const routeFolderId = searchParams?.get('id') || undefined;
  const effectiveFolderId = folderId ?? routeFolderId;

  const [ownerChurchId, setOwnerChurchId] = useState<string | null>(null)
  const { data: dataChurches } = useChurchesFromField()


  const churches = useMemo(() => {
    return dataChurches?.data || []
  }, [dataChurches])

  // Existing files from current folder (embedded in folder attributes)
  const { data: folderDetails } = useFolderDetails(effectiveFolderId);
  const existingFiles: FileMetadata[] = useMemo(() => {
    const apiFiles = folderDetails?.data?.attributes?.files || [];
    return apiFiles.map((f) => ({
      id: String(f.id),
      name: f.attributes.name,
      size: Number(f.attributes.size) || 0,
      type: f.attributes.file_type || 'application/octet-stream',
      url: `/api/files/${f.id}/view`,
    }));
  }, [folderDetails]);

  const [uploadFiles, setUploadFiles] = useState<FileUploadItem[]>([]);

  const [
    { isDragging, errors },
    {
      removeFile,
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles,
    maxSize,
    accept,
    multiple,
    initialFiles: [],
    onFilesChange: (newFiles) => {
      const newUploadFiles = newFiles.map((file) => {
        const existingFile = uploadFiles.find((existing) => existing.id === file.id);
        if (existingFile) {
          // Preserve current status/progress if file already tracked
          return {
            ...existingFile,
            ...file,
          };
        } else {
          // Start as queued to avoid immediate re-entrancy uploads
          return {
            ...file,
            progress: 0,
            status: 'queued' as const,
          };
        }
      });
      setUploadFiles(newUploadFiles);
      onFilesChange?.(newFiles);
    },
  });

  // Upload directly to our API route which will send to S3 and persist DB
  const uploadViaApi = useCallback(async (file: File, folderId?: string, ownerChurchId?: string | null, onProgress?: (p: number) => void) => {
    if (!folderId) {
      throw new Error('{"error":"folder_id es requerido"}');
    }
    if (!ownerChurchId) {
      throw new Error('{"error":"La iglesia es requerida"}');
    }

    const form = new FormData();
    form.append('file', file);
    form.append('folder_id', folderId);
    form.append('owner_church_id', ownerChurchId)

    const res = await new Promise<Response>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/files');
      // Send cookies for auth (same-origin by default)
      xhr.withCredentials = true;

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = (event.loaded / event.total) * 100;
          onProgress(percent);
        }
      };

      xhr.onload = () => {
        const status = xhr.status;
        const responseText = xhr.responseText;
        if (status >= 200 && status < 300) {
          resolve(new Response(responseText, { status }));
        } else {
          reject(new Error(responseText || `Upload failed with status ${status}`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during upload'));

      xhr.send(form);
    });

    if (!res.ok) {
      const msg = await res.text();
      throw new Error(msg || 'Error al subir el archivo');
    }

    return res.json();
  }, []);

  // Start uploads for queued items, ensuring a single start per file using an in-flight guard
  const inFlightRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const startUploads = async () => {
      for (const item of uploadFiles) {
        if (item.status === 'queued' && item.file instanceof File && !inFlightRef.current.has(item.id)) {
          // Mark as in-flight and set status to uploading synchronously to avoid re-entrancy
          inFlightRef.current.add(item.id);
          setUploadFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, status: 'uploading', progress: 0 } : f));

          try {
            await uploadViaApi(item.file, effectiveFolderId, ownerChurchId, (p) => {
              setUploadFiles((prev) => prev.map((f) => f.id === item.id ? { ...f, progress: p } : f));
            });
            setUploadFiles((prev) => prev.map((f) => f.id === item.id ? {
              ...f,
              progress: 100,
              status: 'completed'
            } : f));
            // refresh folder contents and details (files list)
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ['folder-contents', effectiveFolderId] }),
              queryClient.invalidateQueries({ queryKey: ['folder-details', effectiveFolderId] }),
            ]);
          } catch (err) {
            console.error(err);
            setUploadFiles((prev) => prev.map((f) => f.id === item.id ? {
              ...f,
              status: 'error',
              error: err instanceof Error ? err.message : 'Error'
            } : f));
          } finally {
            inFlightRef.current.delete(item.id);
          }
        }
      }
    };

    if (uploadFiles.some((f) => f.status === 'queued')) {
      startUploads();
    }
  }, [uploadFiles, uploadViaApi, queryClient, effectiveFolderId, ownerChurchId]);

  const removeUploadFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((file) => file.id !== fileId));
    removeFile(fileId);
  };

  const retryUpload = (fileId: string) => {
    setUploadFiles((prev) =>
      prev.map((file) =>
        file.id === fileId ? { ...file, progress: 0, status: 'uploading' as const, error: undefined } : file,
      ),
    );
  };

  const getFileIcon = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type;
    if (type?.startsWith('image/')) return <ImageIcon className="size-4" />;
    if (type?.startsWith('video/')) return <VideoIcon className="size-4" />;
    if (type?.startsWith('audio/')) return <HeadphonesIcon className="size-4" />;
    if (type?.includes('pdf')) return <FileTextIcon className="size-4" />;
    if (type?.includes('word') || type?.includes('doc')) return <FileTextIcon className="size-4" />;
    if (type?.includes('excel') || type?.includes('sheet')) return <FileSpreadsheetIcon className="size-4" />;
    if (type?.includes('zip') || type?.includes('rar')) return <FileArchiveIcon className="size-4" />;
    return <FileTextIcon className="size-4" />;
  };

  const getFileTypeLabel = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type;
    if (type?.startsWith('image/')) return 'Image';
    if (type?.startsWith('video/')) return 'Video';
    if (type?.startsWith('audio/')) return 'Audio';
    if (type?.includes('pdf')) return 'PDF';
    if (type?.includes('word') || type?.includes('doc')) return 'Word';
    if (type?.includes('excel') || type?.includes('sheet')) return 'Excel';
    if (type?.includes('zip') || type?.includes('rar')) return 'Archive';
    if (type?.includes('json')) return 'JSON';
    if (type?.includes('text')) return 'Text';
    return 'File';
  };

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyFileId, setPrivacyFileId] = useState<number | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<PreviewFile | null>(null);

  const openPreview = (f: PreviewFile) => {
    setPreviewFile(f);
    setPreviewOpen(true);
  };

  return (
    <div className={cn('w-full space-y-6', className)}>
      {/* Guard: require folder selection for uploads */}
      {!effectiveFolderId && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Selecciona una carpeta</AlertTitle>
          <AlertDescription>
            Para subir archivos, primero selecciona una carpeta en el explorador de la izquierda.
          </AlertDescription>
        </Alert>
      )}
      {/* Upload Area */}
      <div className="border border-dashed p-2 rounded-md">
        <Select defaultValue={churches[0]?.id || ''} onValueChange={(value) => {
          setOwnerChurchId(value)
        }}>
          <SelectTrigger className="w-[210px]">
            <SelectValue placeholder="Selecciona una iglesia" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Seleccione una iglesia</SelectLabel>
              {churches.map((church) => (
                <SelectItem key={church.id} value={church.id}>{church.attributes.name}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <span
          className="text-sm text-muted-foreground">Debes seleccionar una iglesia a la cual perteneces el archivo.</span>
      </div>
      {!ownerChurchId && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Selecciona una iglesia</AlertTitle>
          <AlertDescription>
            Para subir archivos, primero selecciona una iglesia a la que pertenece el archivo.
          </AlertDescription>
        </Alert>
      )}

      <div
        className={cn(
          'relative rounded-lg border border-dashed p-6 text-center transition-colors',
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          !effectiveFolderId && 'opacity-60 pointer-events-none'
        )}
        onDragEnter={effectiveFolderId ? handleDragEnter : undefined}
        onDragLeave={effectiveFolderId ? handleDragLeave : undefined}
        onDragOver={effectiveFolderId ? handleDragOver : undefined}
        onDrop={effectiveFolderId ? handleDrop : undefined}
      >
        <input {...getInputProps({ disabled: !effectiveFolderId })} className="sr-only" />

        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full bg-muted transition-colors',
              isDragging ? 'border-primary bg-primary/10' : 'border-muted-foreground/25',
            )}
          >
            <Upload className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">
              Suelte archivos aquí o{' '}
              <button
                type="button"
                onClick={effectiveFolderId ? openFileDialog : undefined}
                disabled={!effectiveFolderId}
                className={cn('cursor-pointer underline-offset-4', effectiveFolderId ? 'text-primary hover:underline' : 'text-muted-foreground cursor-not-allowed')}
              >
                explorar archivos
              </button>
            </p>
            <p className="text-xs text-muted-foreground">
              Tamaño máximo de archivo: {formatBytes(maxSize)} • Archivos máximos: {maxFiles}
            </p>
          </div>
        </div>
      </div>

      {/* Existing Files from folder */}
      {existingFiles?.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Archivos existentes ({existingFiles.length})</h3>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="text-xs">
                  <TableHead className="h-9">Nombre</TableHead>
                  <TableHead className="h-9">Tipo</TableHead>
                  <TableHead className="h-9">Tamaño</TableHead>
                  <TableHead className="h-9 w-[140px] text-end">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {existingFiles.map((f) => {
                  const isImage = f.type?.startsWith('image/');
                  const isVideo = f.type?.startsWith('video/');
                  const isAudio = f.type?.startsWith('audio/');
                  return (
                    <TableRow key={f.id}>
                      <TableCell className="py-2 ps-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* Preview or icon */}
                          {isImage ? (
                            <Image src={f.url} alt={f.name} width={32} height={32} unoptimized className="size-8 rounded object-cover" />
                          ) : isVideo ? (
                            <video src={f.url} className="size-10 rounded" muted preload="metadata" />
                          ) : isAudio ? (
                            <audio src={f.url} className="max-w-[160px]" controls preload="none" />
                          ) : (
                            getFileIcon(f)
                          )}
                          <p className="truncate text-sm font-medium">{f.name}</p>
                        </div>
                      </TableCell>
                      <TableCell className="py-2">
                        <Badge variant="secondary" className="text-xs">
                          {getFileTypeLabel(f)}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2 text-sm text-muted-foreground">{formatBytes(f.size)}</TableCell>
                      <TableCell className="py-2 pe-1">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="size-8" onClick={() =>
                            openPreview({ id: f.id, name: f.name, type: f.type, url: f.url })
                          } title="Vista previa">
                            <Eye className="size-3.5" />
                          </Button>
                          <Button variant="outline" size="icon" className="size-8" onClick={() => {
                            setPrivacyFileId(Number(f.id));
                            setPrivacyOpen(true);
                          }} title="Privacidad">
                            <Shield className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-8" asChild>
                            <Link href={`/api/files/${f.id}/download`} target="_blank">
                              <Download className="size-3.5" />
                            </Link>
                          </Button>
                          <Button variant="outline" size="icon" className="size-8" onClick={() => {
                            setDeletingId(f.id);
                            setConfirmOpen(true);
                          }}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Confirm delete */}
      <AlertConfirm
        open={confirmOpen}
        onCancel={() => {
          if (!isDeleting) {
            setConfirmOpen(false);
            setDeletingId(null);
          }
        }}
        onConfirm={async () => {
          if (!deletingId) return;
          try {
            setIsDeleting(true);
            await filesApi.delete(Number(deletingId));
            setConfirmOpen(false);
            setDeletingId(null);
            await queryClient.invalidateQueries({ queryKey: ['folder-contents', effectiveFolderId] });
          } catch (e) {
            console.error('Error eliminando archivo', e);
          } finally {
            setIsDeleting(false);
          }
        }}
        title="Eliminar archivo"
        message={deletingId ? '¿Seguro que deseas eliminar este archivo? Esta acción no se puede deshacer.' : ''}
        confirmText={isDeleting ? 'Eliminando...' : 'Eliminar'}
        cancelText="Cancelar"
      />

      <FilePrivacyDialog
        open={privacyOpen}
        fileId={privacyFileId}
        onOpenChange={(o) => {
          setPrivacyOpen(o);
          if (!o) setPrivacyFileId(null);
        }}
        onSaved={async () => {
          await queryClient.invalidateQueries({ queryKey: ['folder-contents', effectiveFolderId] });
        }}
      />

      <FilePreviewDialog
        open={previewOpen}
        file={previewFile}
        onOpenChange={(o) => {
          setPreviewOpen(o);
          if (!o) setPreviewFile(null);
        }}
      />

      {/* Upload Queue */}
      {uploadFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Subidas recientes ({uploadFiles.length})</h3>
            <div className="flex gap-2">
              <Button onClick={openFileDialog} variant="outline" size="sm">
                <CloudUpload />
                Agregar archivos
              </Button>
              <Button onClick={clearFiles} variant="outline" size="sm">
                <Trash2 />
                Limpiar cola
              </Button>
            </div>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="text-xs">
                  <TableHead className="h-9">Nombre</TableHead>
                  <TableHead className="h-9">Tipo</TableHead>
                  <TableHead className="h-9">Tamaño</TableHead>
                  <TableHead className="h-9 w-[140px] text-end">Progreso / Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploadFiles.map((fileItem) => (
                  <TableRow key={fileItem.id}>
                    <TableCell className="py-2 ps-1.5">
                      <div className="flex items-center gap-1">
                        <div
                          className={cn('size-8 shrink-0 relative flex items-center justify-center text-muted-foreground/80')}>
                          {fileItem.status === 'uploading' ? (
                            <div className="relative">
                              <svg className="size-8 -rotate-90" viewBox="0 0 32 32">
                                <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2"
                                  className="text-muted-foreground/20" />
                                <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2"
                                  strokeDasharray={`${2 * Math.PI * 14}`}
                                  strokeDashoffset={`${2 * Math.PI * 14 * (1 - fileItem.progress / 100)}`}
                                  className="text-primary transition-all duration-300" strokeLinecap="round" />
                              </svg>
                              <div className="absolute inset-0 flex items-center justify-center">
                                {getFileIcon(fileItem.file)}
                              </div>
                            </div>
                          ) : (
                            <div
                              className="not-[&]:size-8 flex items-center justify-center">{getFileIcon(fileItem.file)}</div>
                          )}
                        </div>
                        <p className="flex items-center gap-1 truncate text-sm font-medium">
                          {fileItem.file.name}
                          {fileItem.status === 'error' && (
                            <Badge variant="destructive">Error</Badge>
                          )}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant="secondary" className="text-xs">{getFileTypeLabel(fileItem.file)}</Badge>
                    </TableCell>
                    <TableCell
                      className="py-2 text-sm text-muted-foreground">{formatBytes(fileItem.file.size)}</TableCell>
                    <TableCell className="py-2 pe-1">
                      <div className="flex items-center gap-1 justify-end">
                        {fileItem.status === 'error' ? (
                          <Button onClick={() => retryUpload(fileItem.id)} variant="destructive" size="icon">
                            <RefreshCwIcon className="size-3.5" />
                          </Button>
                        ) : (
                          <Button onClick={() => removeUploadFile(fileItem.id)} variant="outline" size="icon"
                            className="size-8">
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <Alert variant="destructive" className="mt-5">
          <TriangleAlert />
          <AlertTitle>Error(es) de carga</AlertTitle>
          <AlertDescription>
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0">{error}</p>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
