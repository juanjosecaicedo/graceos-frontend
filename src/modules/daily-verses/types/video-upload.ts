export interface MultipartUploadPart {
  part_number: number;
  upload_url: string;
}

export interface MultipartUploadData {
  upload_token: string;
  path: string;
  part_size_bytes: number;
  parts_count: number;
  expires_in_seconds: number;
  pending_parts: MultipartUploadPart[];
}

export interface PresignVideoInput {
  extension: string;
  mime_type: string;
  size_bytes: number;
}

export type VideoUploadFailureReason = "network" | "stalled" | "http" | "file_unreadable" | "unknown";

export interface VideoUploadFailureInput {
  reason: VideoUploadFailureReason;
  http_status: number | null;
  size_bytes: number;
  uploaded_bytes: number;
  part_number: number | null;
  multipart: boolean;
  connection_type: string | null;
  effective_type: string | null;
  user_agent: string;
}

export type VideoUploadStatus =
  | "idle"
  | "uploading"
  | "waiting_connection"
  | "retrying"
  | "finishing"
  | "failed";

export interface UploadedVideo {
  video_path: string;
  video_original_name: string;
  video_mime_type: string;
  video_size_bytes: number;
  video_duration_seconds: number | null;
}
