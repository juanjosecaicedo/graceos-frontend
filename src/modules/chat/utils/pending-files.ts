import { format } from "date-fns";

const DISALLOWED_VIDEO = ["mp4", "avi", "mov", "wmv", "mkv", "flv", "webm", "3gp", "m4v", "ogv"];
const MAX_FILE_SIZE = 4 * 1024 * 1024;

export const MAX_FILES = 5;

export interface PendingFile {
  id: string;
  file: File;
  preview_url: string | null;
}

export type FileRejection = "video" | "size";

export function getFileRejection(file: File): FileRejection | null {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (file.type.startsWith("video/") || DISALLOWED_VIDEO.includes(ext)) return "video";
  return file.size > MAX_FILE_SIZE ? "size" : null;
}

export function toPendingFile(file: File): PendingFile {
  return {
    id: crypto.randomUUID?.() ?? `${file.name}-${file.lastModified}-${Math.random()}`,
    file,
    preview_url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
  };
}

export function releasePreview(pending: PendingFile) {
  if (pending.preview_url) URL.revokeObjectURL(pending.preview_url);
}

/**
 * Archivos del portapapeles. Word y Excel copian el texto junto con una imagen
 * de ese mismo texto: en ese caso se deja pegar el texto.
 */
export function getClipboardFiles(clipboard: DataTransfer, imageName: string): File[] {
  const types = Array.from(clipboard.types);
  if (types.includes("text/plain") && types.includes("text/html")) return [];

  return Array.from(clipboard.files).map((file) => {
    // El navegador llama "image.png" a toda captura pegada.
    if (!/^image\.\w+$/.test(file.name)) return file;
    const ext = file.name.split(".").pop();
    const name = `${imageName}-${format(new Date(), "yyyyMMdd-HHmmss")}.${ext}`;
    return new File([file], name, { type: file.type, lastModified: file.lastModified });
  });
}
