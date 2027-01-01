import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { ApiRequestError } from "@/lib/api/baseApi";
import type { PublicContentConfig } from "../types";
import type { UploadedVideo, VideoUploadStatus } from "../types/video-upload";
import { readVideoMetadata } from "../utils/s3-upload";
import { VideoUploadError } from "../utils/video-upload/errors";
import { reportUploadFailure } from "../utils/video-upload/report-failure";
import { VideoUploader } from "../utils/video-upload/video-uploader";
import { videoSchema } from "../validations/video";

interface CurrentUpload {
  file: File;
  uploader: VideoUploader;
  duration_seconds: number | null;
}

export function useVideoUpload(
  token: string,
  config: PublicContentConfig,
  onUploaded: (video: UploadedVideo, file: File) => void,
) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<VideoUploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<CurrentUpload | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const errorMessage = (cause: unknown) => {
    if (cause instanceof VideoUploadError) return t(`daily_verse.upload.errors.${cause.reason}`);
    if (cause instanceof ApiRequestError && cause.status) return cause.message;
    return t("daily_verse.upload.errors.network");
  };

  const run = async ({ file, uploader, duration_seconds }: CurrentUpload) => {
    const { signal } = (controller.current = new AbortController());
    setError(null);
    try {
      const video_path = await uploader.run(signal);
      if (signal.aborted) return;
      setStatus("idle");
      onUploaded(
        {
          video_path,
          video_original_name: file.name,
          video_mime_type: file.type || "video/mp4",
          video_size_bytes: file.size,
          video_duration_seconds: duration_seconds,
        },
        file,
      );
    } catch (cause) {
      if (signal.aborted) return;
      setStatus("failed");
      setError(errorMessage(cause));
      reportUploadFailure(token, file, uploader, cause);
    }
  };

  const select = async (file: File) => {
    controller.current?.abort();
    current.current = null;
    setStatus("idle");
    setProgress(0);

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const { durationSeconds: duration_seconds } = await readVideoMetadata(file);
    const result = videoSchema(t, config).safeParse({ extension, size_bytes: file.size, duration_seconds });
    if (!result.success) return setError(result.error.issues[0].message);

    const input = { extension, mime_type: file.type || "video/mp4", size_bytes: file.size };
    const uploader = new VideoUploader(token, file, input, { onProgress: setProgress, onStatus: setStatus });
    current.current = { file, uploader, duration_seconds };
    await run(current.current);
  };

  const retry = () => (current.current ? run(current.current) : undefined);

  const is_uploading = status !== "idle" && status !== "failed";
  return { status, progress, error, is_uploading, can_retry: status === "failed", select, retry };
}
