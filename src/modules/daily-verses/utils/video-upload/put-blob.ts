import { VideoUploadError } from "./errors";

/** A mobile connection can hang without ever failing; after this long with no progress, give up on it. */
const STALL_TIMEOUT_MS = 45_000;

interface PutOptions {
  signal: AbortSignal;
  content_type?: string;
  onProgress: (loadedBytes: number) => void;
}

/** PUT straight to S3. Uses XHR because fetch does not report upload progress. */
export function putBlob(url: string, blob: Blob, options: PutOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let stallTimer: ReturnType<typeof setTimeout>;

    const settle = (action: () => void) => {
      clearTimeout(stallTimer);
      options.signal.removeEventListener("abort", onAbort);
      action();
    };
    const onAbort = () => {
      settle(() => reject(new DOMException("Aborted", "AbortError")));
      xhr.abort();
    };
    const watchForStall = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        settle(() => reject(new VideoUploadError("stalled")));
        xhr.abort();
      }, STALL_TIMEOUT_MS);
    };

    xhr.open("PUT", url);
    if (options.content_type) xhr.setRequestHeader("Content-Type", options.content_type);
    xhr.upload.onprogress = (event) => {
      watchForStall();
      options.onProgress(event.loaded);
    };
    xhr.onerror = () => settle(() => reject(new VideoUploadError("network")));
    xhr.onload = () =>
      settle(() =>
        xhr.status >= 200 && xhr.status < 300
          ? resolve()
          : reject(new VideoUploadError("http", xhr.status)),
      );

    options.signal.addEventListener("abort", onAbort);
    watchForStall();
    xhr.send(blob);
  });
}

/**
 * Copies a slice into memory before sending it. If the phone cannot read the file (kept only in the
 * cloud, moved or deleted) this fails here, instead of looking like a network error.
 */
export async function readSlice(file: File, start: number, end: number): Promise<Blob> {
  try {
    return new Blob([await file.slice(start, end).arrayBuffer()]);
  } catch {
    throw new VideoUploadError("file_unreadable");
  }
}
