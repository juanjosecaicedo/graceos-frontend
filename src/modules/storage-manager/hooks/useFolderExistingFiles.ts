import { useMemo } from "react";
import { type FileMetadata } from "@/hooks/use-file-upload";
import { useFolderDetails } from "./useFolderQueries";

export function useFolderExistingFiles(effectiveFolderId?: string) {
  const { data: folderDetails } = useFolderDetails(effectiveFolderId);

  const existingFiles: FileMetadata[] = useMemo(() => {
    return (folderDetails?.data?.attributes?.files || []).map((f) => ({
      id: String(f.id),
      name: f.attributes.name,
      size: Number(f.attributes.size) || 0,
      type: f.attributes.file_type || "application/octet-stream",
      url: `/api/files/${f.id}/view`,
    }));
  }, [folderDetails]);

  return { existingFiles };
}

