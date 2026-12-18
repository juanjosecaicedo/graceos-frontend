"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import {
  MAX_FILES, getFileRejection, releasePreview, toPendingFile, type PendingFile,
} from "../utils/pending-files";

/** Archivos elegidos, pegados o soltados que aún no se envían. */
export function usePendingFiles() {
  const { t } = useTranslation();
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const filesRef = useRef<PendingFile[]>([]);

  const update = useCallback((next: PendingFile[]) => {
    filesRef.current = next;
    setPendingFiles(next);
  }, []);

  useEffect(() => () => filesRef.current.forEach(releasePreview), []);

  const addFiles = useCallback((files: File[]) => {
    const valid = files.filter((file) => {
      const rejection = getFileRejection(file);
      if (rejection === "video") {
        toast.error(t("chat.input.video_not_allowed"), {
          description: t("chat.input.video_not_allowed_desc", { fileName: file.name }),
        });
      } else if (rejection === "size") {
        toast.error(t("chat.input.file_too_large"), {
          description: t("chat.input.file_too_large_desc", { fileName: file.name }),
        });
      }
      return rejection === null;
    });

    const room = MAX_FILES - filesRef.current.length;
    if (valid.length > room) {
      toast.warning(t("chat.input.attachment_limit"), { description: t("chat.input.attachment_limit_desc") });
    }
    const accepted = valid.slice(0, Math.max(room, 0)).map(toPendingFile);
    if (accepted.length) update([...filesRef.current, ...accepted]);
  }, [t, update]);

  const removeFiles = useCallback((ids: string[]) => {
    filesRef.current.filter((item) => ids.includes(item.id)).forEach(releasePreview);
    update(filesRef.current.filter((item) => !ids.includes(item.id)));
  }, [update]);

  return { pendingFiles, addFiles, removeFiles };
}
