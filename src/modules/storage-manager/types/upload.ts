import type { FileWithPreview } from "@/hooks/use-file-upload";

export interface FileUploadItem extends FileWithPreview {
  progress: number;
  status: "queued" | "uploading" | "completed" | "error";
  error?: string;
  s3Key?: string;
}

