export async function readVideoMetadata(
  file: File,
): Promise<{ durationSeconds: number | null }> {
  if (typeof document === "undefined") {
    return { durationSeconds: null };
  }

  return new Promise((resolve) => {
    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(file);
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration)
        ? Math.ceil(video.duration)
        : null;
      URL.revokeObjectURL(objectUrl);
      resolve({ durationSeconds: duration });
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ durationSeconds: null });
    };
    video.src = objectUrl;
  });
}

export function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  headers: Record<string, string | string[]>,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);

    Object.entries(headers).forEach(([key, value]) => {
      const normalizedKey = key.toLowerCase();
      if (normalizedKey === "host" || normalizedKey === "content-length") {
        return;
      }
      const headerValue = Array.isArray(value) ? value[0] : value;
      if (headerValue) {
        xhr.setRequestHeader(key, headerValue);
      }
    });

    if (!headers["Content-Type"] && !headers["content-type"] && file.type) {
      xhr.setRequestHeader("Content-Type", file.type);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`S3 upload failed with HTTP ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error uploading video"));
    xhr.send(file);
  });
}

