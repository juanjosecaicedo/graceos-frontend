import type { VideoUploadStatus } from "../../types/video-upload";
import { sleep, waitUntilOnline } from "./connection";
import { isRetryable, throwIfAborted } from "./errors";

const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000, 15000, 30000];

interface RetryOptions {
  signal: AbortSignal;
  onStatus: (status: VideoUploadStatus) => void;
  shouldRetry?: (error: unknown) => boolean;
}

/** Repeats `task` with growing pauses. Time spent offline does not use up attempts. */
export async function withRetry<T>(
  task: (previousError: unknown) => Promise<T>,
  { signal, onStatus, shouldRetry = isRetryable }: RetryOptions,
): Promise<T> {
  let previousError: unknown = null;

  for (let attempt = 0; ; ) {
    throwIfAborted(signal);
    try {
      return await task(previousError);
    } catch (error) {
      if (signal.aborted || !shouldRetry(error)) throw error;
      previousError = error;

      if (!navigator.onLine) {
        onStatus("waiting_connection");
        await waitUntilOnline(signal);
        continue;
      }
      if (attempt >= RETRY_DELAYS_MS.length) throw error;
      onStatus("retrying");
      await sleep(RETRY_DELAYS_MS[attempt], signal);
      attempt += 1;
    }
  }
}
