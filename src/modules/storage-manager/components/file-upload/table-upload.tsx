"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  formatBytes,
  useFileUpload,
  type FileMetadata,
  type FileWithPreview,
} from "@/hooks/use-file-upload";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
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
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { filesApi } from "@/modules/storage-manager/api/files";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useFolderDetails } from "@/modules/storage-manager/hooks/useFolderQueries";
import { FilePrivacyDialog } from "@/modules/storage-manager/components/file-upload/file-privacy-dialog";
import {
  FilePreviewDialog,
  type PreviewFile,
} from "@/modules/storage-manager/components/file-preview-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "sonner";

interface FileUploadItem extends FileWithPreview {
  progress: number;
  status: "queued" | "uploading" | "completed" | "error";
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

export default function TableUpload({
  folderId,
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024,
  accept = "*",
  multiple = true,
  className,
  onFilesChange,
}: TableUploadProps) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const routeFolderId = searchParams?.get("id") || undefined;
  const effectiveFolderId = folderId ?? routeFolderId;
  const { t } = useTranslation();

  const [ownerChurchId, setOwnerChurchId] = useState<string | null>(null);
  const { data: dataChurches } = useChurchesFromField();

  const churches = useMemo(() => {
    return dataChurches?.data || [];
  }, [dataChurches]);

  const { data: folderDetails } = useFolderDetails(effectiveFolderId);
  const existingFiles: FileMetadata[] = useMemo(() => {
    const apiFiles = folderDetails?.data?.attributes?.files || [];
    return apiFiles.map((f) => ({
      id: String(f.id),
      name: f.attributes.name,
      size: Number(f.attributes.size) || 0,
      type: f.attributes.file_type || "application/octet-stream",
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
      if (!ownerChurchId && newFiles.length > 0) {
        toast.error(t("storage_manager.select_church_warning"));
      }

      const newUploadFiles = newFiles.map((file) => {
        const existingFile = uploadFiles.find(
          (existing) => existing.id === file.id,
        );
        if (existingFile) {
          return {
            ...existingFile,
            ...file,
          };
        } else {
          return {
            ...file,
            progress: 0,
            status: "queued" as const,
          };
        }
      });
      setUploadFiles(newUploadFiles);
      onFilesChange?.(newFiles);
    },
  });

  const uploadViaApi = useCallback(
    async (
      file: File,
      folderId?: string,
      ownerChurchId?: string | null,
      onProgress?: (p: number) => void,
    ) => {
      if (!folderId) {
        throw new Error("folder_id es requerido");
      }
      if (!ownerChurchId) {
        throw new Error("La iglesia es requerida");
      }

      const form = new FormData();
      form.append("file", file);
      form.append("folder_id", folderId);
      form.append("owner_church_id", ownerChurchId);

      const res = await new Promise<Response>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/files");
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
            reject(
              new Error(responseText || `Upload failed with status ${status}`),
            );
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload"));

        xhr.send(form);
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Error al subir el archivo");
      }

      return res.json();
    },
    [],
  );

  const inFlightRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const startUploads = async () => {
      for (const item of uploadFiles) {
        if (
          item.status === "queued" &&
          item.file instanceof File &&
          !inFlightRef.current.has(item.id)
        ) {
          inFlightRef.current.add(item.id);
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === item.id ? { ...f, status: "uploading", progress: 0 } : f,
            ),
          );

          const toastId = `upload-${item.id}`;
          toast.loading(
            t("storage_manager.uploading_file", { name: item.file.name }),
            { id: toastId },
          );

          try {
            await uploadViaApi(
              item.file,
              effectiveFolderId,
              ownerChurchId,
              (p) => {
                setUploadFiles((prev) =>
                  prev.map((f) =>
                    f.id === item.id ? { ...f, progress: p } : f,
                  ),
                );
              },
            );

            setUploadFiles((prev) =>
              prev.map((f) =>
                f.id === item.id
                  ? {
                      ...f,
                      progress: 100,
                      status: "completed",
                    }
                  : f,
              ),
            );

            toast.success(
              t("storage_manager.upload_success", { name: item.file.name }),
              { id: toastId },
            );

            // Invalidate ALL file & folder query keys so the FileList and TableUpload update immediately!
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ["folder-files"] }),
              queryClient.invalidateQueries({ queryKey: ["folder-contents"] }),
              queryClient.invalidateQueries({ queryKey: ["folder-details"] }),
            ]);
          } catch (err) {
            console.error(err);
            setUploadFiles((prev) =>
              prev.map((f) =>
                f.id === item.id
                  ? {
                      ...f,
                      status: "error",
                      error: err instanceof Error ? err.message : "Error",
                    }
                  : f,
              ),
            );
            toast.error(
              t("storage_manager.upload_error", { name: item.file.name }),
              { id: toastId },
            );
          } finally {
            inFlightRef.current.delete(item.id);
          }
        }
      }
    };

    if (uploadFiles.some((f) => f.status === "queued")) {
      startUploads();
    }
  }, [
    uploadFiles,
    uploadViaApi,
    queryClient,
    effectiveFolderId,
    ownerChurchId,
    t,
  ]);

  const removeUploadFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((file) => file.id !== fileId));
    removeFile(fileId);
  };

  const retryUpload = (fileId: string) => {
    setUploadFiles((prev) =>
      prev.map((file) =>
        file.id === fileId
          ? {
              ...file,
              progress: 0,
              status: "queued" as const,
              error: undefined,
            }
          : file,
      ),
    );
  };

  const activeUploadingFiles = useMemo(() => {
    return uploadFiles.filter((f) => f.status === "uploading");
  }, [uploadFiles]);

  const activeProgressAverage = useMemo(() => {
    if (activeUploadingFiles.length === 0) return 0;
    const sum = activeUploadingFiles.reduce(
      (acc, curr) => acc + curr.progress,
      0,
    );
    return Math.round(sum / activeUploadingFiles.length);
  }, [activeUploadingFiles]);

  const getFileIcon = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type;
    if (type?.startsWith("image/"))
      return <ImageIcon className="size-4 text-blue-500" />;
    if (type?.startsWith("video/"))
      return <VideoIcon className="size-4 text-purple-500" />;
    if (type?.startsWith("audio/"))
      return <HeadphonesIcon className="size-4 text-amber-500" />;
    if (type?.includes("pdf"))
      return <FileTextIcon className="size-4 text-red-500" />;
    if (type?.includes("word") || type?.includes("doc"))
      return <FileTextIcon className="size-4 text-blue-600" />;
    if (type?.includes("excel") || type?.includes("sheet"))
      return <FileSpreadsheetIcon className="size-4 text-emerald-600" />;
    if (type?.includes("zip") || type?.includes("rar"))
      return <FileArchiveIcon className="size-4 text-amber-600" />;
    return <FileTextIcon className="size-4 text-muted-foreground" />;
  };

  const getFileTypeLabel = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type;
    if (type?.startsWith("image/")) return t("storage_manager.types.image");
    if (type?.startsWith("video/")) return t("storage_manager.types.video");
    if (type?.startsWith("audio/")) return t("storage_manager.types.audio");
    if (type?.includes("pdf")) return t("storage_manager.types.pdf");
    if (type?.includes("word") || type?.includes("doc"))
      return t("storage_manager.types.word");
    if (type?.includes("excel") || type?.includes("sheet"))
      return t("storage_manager.types.excel");
    if (type?.includes("zip") || type?.includes("rar"))
      return t("storage_manager.types.archive");
    if (type?.includes("json")) return t("storage_manager.types.json");
    if (type?.includes("text")) return t("storage_manager.types.text");
    return t("storage_manager.types.file");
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
    <div className={cn("w-full flex flex-col gap-6", className)}>
      {!effectiveFolderId && (
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>{t("storage_manager.select_folder")}</AlertTitle>
          <AlertDescription>
            {t("storage_manager.create_folder_desc")}
          </AlertDescription>
        </Alert>
      )}

      {/* Active Uploading Floating Banner */}
      {activeUploadingFiles.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl border border-primary/20 bg-primary/5 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <Loader2 className="size-4 animate-spin text-primary shrink-0" />
            <span className="text-xs font-semibold text-primary">
              {t("storage_manager.uploading_count", {
                count: activeUploadingFiles.length,
              })}
            </span>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-64">
            <Progress value={activeProgressAverage} className="h-2 flex-1" />
            <span className="text-xs font-bold text-primary shrink-0">
              {activeProgressAverage}%
            </span>
          </div>
        </div>
      )}

      {/* Church Selector Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg border bg-card">
        <div className="flex items-center gap-3">
          <Select
            defaultValue={churches[0]?.id || ""}
            onValueChange={(value) => setOwnerChurchId(value)}
          >
            <SelectTrigger className="w-[220px] h-9">
              <SelectValue placeholder={t("storage_manager.select_folder")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Iglesias</SelectLabel>
                {churches.map((church) => (
                  <SelectItem key={church.id} value={church.id}>
                    {church.attributes.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground">
          Selecciona la iglesia propietaria antes de subir archivos.
        </span>
      </div>

      {!ownerChurchId && (
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>Selecciona una iglesia</AlertTitle>
          <AlertDescription>
            {t("storage_manager.select_church_warning")}
          </AlertDescription>
        </Alert>
      )}

      {/* Dropzone */}
      <div
        className={cn(
          "relative rounded-xl border-2 border-dashed p-8 text-center transition-all bg-card/40",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-muted-foreground/25 hover:border-primary/50",
          !effectiveFolderId && "opacity-60 pointer-events-none",
        )}
        onDragEnter={effectiveFolderId ? handleDragEnter : undefined}
        onDragLeave={effectiveFolderId ? handleDragLeave : undefined}
        onDragOver={effectiveFolderId ? handleDragOver : undefined}
        onDrop={effectiveFolderId ? handleDrop : undefined}
      >
        <input
          {...getInputProps({ disabled: !effectiveFolderId })}
          className="sr-only"
        />

        <div className="flex flex-col items-center gap-3">
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors",
              isDragging && "bg-primary text-primary-foreground",
            )}
          >
            <Upload className="size-6" />
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">
              {t("storage_manager.drag_drop_title")}{" "}
              <button
                type="button"
                onClick={effectiveFolderId ? openFileDialog : undefined}
                disabled={!effectiveFolderId}
                className={cn(
                  "font-semibold cursor-pointer underline-offset-4",
                  effectiveFolderId
                    ? "text-primary hover:underline"
                    : "text-muted-foreground cursor-not-allowed",
                )}
              >
                {t("storage_manager.drag_drop_desc")}
              </button>
            </p>
            <p className="text-xs text-muted-foreground">
              Max: {formatBytes(maxSize)} • Max: {maxFiles} archivos
            </p>
          </div>
        </div>
      </div>

      {/* Existing Files */}
      {existingFiles?.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {t("storage_manager.files")} ({existingFiles.length})
          </h3>
          <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
            <Table>
              <TableHeader>
                <TableRow className="text-xs uppercase tracking-wider bg-muted/40">
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.name_col")}
                  </TableHead>
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.types.file")}
                  </TableHead>
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.size_col")}
                  </TableHead>
                  <TableHead className="h-9 w-[140px] text-end font-semibold">
                    {t("storage_manager.actions_col")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {existingFiles.map((f) => {
                  const isImage = f.type?.startsWith("image/");
                  const isVideo = f.type?.startsWith("video/");
                  const isAudio = f.type?.startsWith("audio/");
                  return (
                    <TableRow key={f.id} className="hover:bg-muted/40">
                      <TableCell className="py-2.5 ps-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {isImage ? (
                            <Image
                              src={f.url}
                              alt={f.name}
                              width={36}
                              height={36}
                              unoptimized
                              className="size-9 rounded-md object-cover border shrink-0"
                            />
                          ) : isVideo ? (
                            <video
                              src={f.url}
                              className="size-9 rounded-md border bg-black object-cover shrink-0"
                              muted
                              preload="metadata"
                            />
                          ) : isAudio ? (
                            <audio
                              src={f.url}
                              className="max-w-[140px]"
                              controls
                              preload="none"
                            />
                          ) : (
                            getFileIcon(f)
                          )}
                          <p className="truncate text-sm font-medium text-foreground">
                            {f.name}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5">
                        <Badge
                          variant="secondary"
                          className="text-xs font-normal"
                        >
                          {getFileTypeLabel(f)}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5 text-xs text-muted-foreground">
                        {formatBytes(f.size)}
                      </TableCell>
                      <TableCell className="py-2.5 pe-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() =>
                              openPreview({
                                id: f.id,
                                name: f.name,
                                type: f.type,
                                url: f.url,
                              })
                            }
                            title={t("storage_manager.preview")}
                          >
                            <Eye className="size-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            onClick={() => {
                              setPrivacyFileId(Number(f.id));
                              setPrivacyOpen(true);
                            }}
                            title={t("storage_manager.privacy")}
                          >
                            <Shield className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            asChild
                          >
                            <Link
                              href={`/api/files/${f.id}/download`}
                              target="_blank"
                            >
                              <Download className="size-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => {
                              setDeletingId(f.id);
                              setConfirmOpen(true);
                            }}
                          >
                            <Trash2 className="size-4" />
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
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ["folder-files"] }),
              queryClient.invalidateQueries({ queryKey: ["folder-contents"] }),
              queryClient.invalidateQueries({ queryKey: ["folder-details"] }),
            ]);
          } catch (e) {
            console.error("Error eliminando archivo", e);
          } finally {
            setIsDeleting(false);
          }
        }}
        title={t("storage_manager.delete_file_title")}
        message={
          deletingId ? t("storage_manager.delete_confirm", { name: "" }) : ""
        }
        confirmText={
          isDeleting
            ? t("storage_manager.deleting")
            : t("storage_manager.delete")
        }
        cancelText={t("storage_manager.cancel")}
      />

      <FilePrivacyDialog
        open={privacyOpen}
        fileId={privacyFileId}
        onOpenChange={(o) => {
          setPrivacyOpen(o);
          if (!o) setPrivacyFileId(null);
        }}
        onSaved={async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["folder-files"] }),
            queryClient.invalidateQueries({ queryKey: ["folder-contents"] }),
          ]);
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
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {t("storage_manager.upload_files")} ({uploadFiles.length})
            </h3>
            <div className="flex gap-2">
              <Button onClick={openFileDialog} variant="outline" size="sm">
                <CloudUpload className="size-4 mr-1.5" />
                {t("storage_manager.upload_files")}
              </Button>
              <Button onClick={clearFiles} variant="outline" size="sm">
                <Trash2 className="size-4 mr-1.5" />
                {t("storage_manager.cancel")}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
            <Table>
              <TableHeader>
                <TableRow className="text-xs uppercase tracking-wider bg-muted/40">
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.name_col")}
                  </TableHead>
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.types.file")}
                  </TableHead>
                  <TableHead className="h-9 font-semibold">
                    {t("storage_manager.size_col")}
                  </TableHead>
                  <TableHead className="h-9 font-semibold">Estado</TableHead>
                  <TableHead className="h-9 w-[100px] text-end font-semibold">
                    {t("storage_manager.actions_col")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploadFiles.map((fileItem) => (
                  <TableRow key={fileItem.id} className="hover:bg-muted/40">
                    <TableCell className="py-2.5 ps-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 shrink-0 flex items-center justify-center">
                          {getFileIcon(fileItem.file)}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="truncate text-sm font-medium text-foreground">
                            {fileItem.file.name}
                          </span>
                          {fileItem.status === "uploading" && (
                            <Progress
                              value={fileItem.progress}
                              className="h-1.5 w-36 mt-1"
                            />
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <Badge
                        variant="secondary"
                        className="text-xs font-normal"
                      >
                        {getFileTypeLabel(fileItem.file)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2.5 text-xs text-muted-foreground">
                      {formatBytes(fileItem.file.size)}
                    </TableCell>
                    <TableCell className="py-2.5">
                      {fileItem.status === "uploading" && (
                        <Badge
                          variant="outline"
                          className="text-primary border-primary/30 bg-primary/5 flex items-center gap-1.5 w-fit"
                        >
                          <Loader2 className="size-3 animate-spin text-primary" />
                          <span>{Math.round(fileItem.progress)}%</span>
                        </Badge>
                      )}
                      {fileItem.status === "completed" && (
                        <Badge
                          variant="outline"
                          className="text-emerald-600 border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/30 flex items-center gap-1.5 w-fit"
                        >
                          <CheckCircle2 className="size-3 text-emerald-600" />
                          <span>{t("storage_manager.upload_complete")}</span>
                        </Badge>
                      )}
                      {fileItem.status === "error" && (
                        <Badge
                          variant="destructive"
                          className="flex items-center gap-1 w-fit"
                        >
                          <TriangleAlert className="size-3" />
                          <span>Error</span>
                        </Badge>
                      )}
                      {fileItem.status === "queued" && (
                        <Badge
                          variant="secondary"
                          className="text-muted-foreground w-fit"
                        >
                          En cola
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 pe-3">
                      <div className="flex items-center gap-1 justify-end">
                        {fileItem.status === "error" ? (
                          <Button
                            onClick={() => retryUpload(fileItem.id)}
                            variant="destructive"
                            size="icon"
                            className="size-8"
                          >
                            <RefreshCwIcon className="size-3.5" />
                          </Button>
                        ) : (
                          <Button
                            onClick={() => removeUploadFile(fileItem.id)}
                            variant="ghost"
                            size="icon"
                            className="size-8"
                          >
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
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>Error(es) de carga</AlertTitle>
          <AlertDescription>
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0 text-xs">
                {error}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
