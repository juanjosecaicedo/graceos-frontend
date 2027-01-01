export interface ChatAttachment {
  id: number;
  file_name: string;
  file_size: number;
  mime_type: string;
  file_type: "image" | "document" | "audio";
  url: string;
  created_at?: string;
}
