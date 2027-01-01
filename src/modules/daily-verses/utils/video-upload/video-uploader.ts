import { dailyVersePublicLinksApi } from "../../api-client/public-links";
import type { MultipartUploadData, PresignVideoInput, VideoUploadStatus } from "../../types/video-upload";
import { isMultipartUnavailable, isRetryable, isUploadDiscarded, VideoUploadError } from "./errors";
import { putBlob, readSlice } from "./put-blob";
import { withRetry } from "./with-retry";

interface Listeners {
  onProgress: (percent: number) => void;
  onStatus: (status: VideoUploadStatus) => void;
}

/** Uploads one file. Calling `run` again after a failure continues with the parts that are missing. */
export class VideoUploader {
  uploaded_bytes = 0;
  part_number: number | null = null;
  multipart = true;
  private session: MultipartUploadData | null = null;

  constructor(
    private readonly token: string,
    private readonly file: File,
    private readonly input: PresignVideoInput,
    private readonly listeners: Listeners,
  ) {}

  /** Returns the path of the stored video. */
  async run(signal: AbortSignal): Promise<string> {
    this.listeners.onStatus("uploading");
    await readSlice(this.file, 0, 1);
    if (this.session) await this.retry(signal, () => this.resume());
    else if (this.multipart) await this.start(signal);
    return this.session ? this.uploadParts(this.session, signal) : this.uploadWhole(signal);
  }

  private async start(signal: AbortSignal) {
    const request = () => dailyVersePublicLinksApi.startMultipartUpload(this.token, this.input);
    const shouldRetry = (error: unknown) => isRetryable(error) && !isMultipartUnavailable(error);
    try {
      this.session = (await this.retry(signal, request, shouldRetry)).data;
    } catch (error) {
      if (!isMultipartUnavailable(error)) throw error;
      this.multipart = false;
    }
  }

  /** Renews the signed URLs and learns which parts S3 already has. */
  private async resume() {
    const upload_token = this.session!.upload_token;
    try {
      this.session = (await dailyVersePublicLinksApi.resumeMultipartUpload(this.token, upload_token)).data;
    } catch (error) {
      if (isUploadDiscarded(error)) this.session = null;
      throw error;
    }
  }

  private async uploadParts(session: MultipartUploadData, signal: AbortSignal): Promise<string> {
    for (const { part_number } of session.pending_parts) {
      this.part_number = part_number;
      const start = (part_number - 1) * session.part_size_bytes;
      const blob = await readSlice(this.file, start, start + session.part_size_bytes);
      await this.retry(signal, async (previous) => {
        if (previous instanceof VideoUploadError && previous.http_status === 403) await this.resume();
        const part = this.session!.pending_parts.find((item) => item.part_number === part_number);
        if (part) await this.put(part.upload_url, blob, start, signal);
      });
    }
    this.part_number = null;
    this.listeners.onStatus("finishing");
    const { data } = await this.retry(signal, () =>
      dailyVersePublicLinksApi.completeMultipartUpload(this.token, this.session!.upload_token),
    );
    return data.path;
  }

  private uploadWhole(signal: AbortSignal): Promise<string> {
    return this.retry(signal, async () => {
      const { data } = await dailyVersePublicLinksApi.presignContentVideo(this.token, this.input);
      await this.put(data.upload_url, this.file, 0, signal, this.input.mime_type);
      return data.path;
    });
  }

  private put(url: string, blob: Blob, offset: number, signal: AbortSignal, content_type?: string) {
    const onProgress = (loaded: number) => {
      this.uploaded_bytes = Math.min(offset + loaded, this.file.size);
      this.listeners.onStatus("uploading");
      this.listeners.onProgress(Math.round((this.uploaded_bytes / this.file.size) * 100));
    };
    return putBlob(url, blob, { signal, content_type, onProgress });
  }

  private retry<T>(signal: AbortSignal, task: (previous: unknown) => Promise<T>, shouldRetry = isRetryable) {
    return withRetry(task, { signal, shouldRetry, onStatus: this.listeners.onStatus });
  }
}
