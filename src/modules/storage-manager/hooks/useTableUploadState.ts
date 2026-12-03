import { useState, useCallback, useRef, useEffect } from "react";
import { toast } from "@/lib/toast";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { FileUploadItem } from "../types/upload";

function uploadFileXhr(file: File, folderId: string, ownerChurchId: string, onProgress?: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder_id", folderId);
    form.append("owner_church_id", ownerChurchId);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/files");
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.((e.loaded / e.total) * 100);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(xhr.responseText || "Error")));
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(form);
  });
}

export function useTableUploadState(effectiveFolderId?: string, ownerChurchId?: string | null) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [uploadFiles, setUploadFiles] = useState<FileUploadItem[]>([]);
  const inFlightRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    uploadFiles.forEach(async (item) => {
      if (item.status !== "queued" || !(item.file instanceof File) || inFlightRef.current.has(item.id)) return;
      if (!effectiveFolderId || !ownerChurchId) return;
      inFlightRef.current.add(item.id);
      setUploadFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, status: "uploading", progress: 0 } : f)));
      const toastId = `upload-${item.id}`;
      toast.loading(t("storage_manager.uploading_file", { name: item.file.name }), { id: toastId });
      try {
        await uploadFileXhr(item.file, effectiveFolderId, ownerChurchId, (p) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, progress: p } : f)));
        });
        setUploadFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, progress: 100, status: "completed" } : f)));
        toast.success(t("storage_manager.upload_success", { name: item.file.name }), { id: toastId });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["folder-files"] }),
          queryClient.invalidateQueries({ queryKey: ["folder-contents"] }),
          queryClient.invalidateQueries({ queryKey: ["folder-details"] }),
        ]);
      } catch (err) {
        console.error(err);
        setUploadFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, status: "error", error: "Error" } : f)));
        toast.error(t("storage_manager.upload_error", { name: item.file.name }), { id: toastId });
      } finally {
        inFlightRef.current.delete(item.id);
      }
    });
  }, [uploadFiles, effectiveFolderId, ownerChurchId, queryClient, t]);

  const removeUploadFile = useCallback((id: string) => setUploadFiles((prev) => prev.filter((f) => f.id !== id)), []);
  const retryUpload = useCallback((id: string) => {
    setUploadFiles((prev) => prev.map((f) => (f.id === id ? { ...f, progress: 0, status: "queued", error: undefined } : f)));
  }, []);

  const activeFiles = uploadFiles.filter((f) => f.status === "uploading");
  const avgProgress = activeFiles.length ? Math.round(activeFiles.reduce((acc, c) => acc + c.progress, 0) / activeFiles.length) : 0;

  return { uploadFiles, setUploadFiles, removeUploadFile, retryUpload, activeCount: activeFiles.length, avgProgress };
}

