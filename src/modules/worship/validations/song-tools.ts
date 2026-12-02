import { z } from "zod";

type Translate = (key: string) => string;

/** Renaming a stored file only changes its name; a link may also change its address. */
export function createSongFileNameSchema(t: Translate) {
  return z.object({
    name: z.string().trim().min(1, t("worship.validation.name_required")).max(255),
    url: z.string(),
  });
}

export const SONG_IMPORT_MAX_FILES = 40;
export const SONG_IMPORT_MAX_BYTES = 5 * 1024 * 1024;

export function createSongImportSchema(t: Translate) {
  return z.object({
    files: z
      .array(z.instanceof(File))
      .min(1, t("worship.validation.import_files_required"))
      .max(SONG_IMPORT_MAX_FILES, t("worship.validation.import_files_max"))
      .refine((files) => files.every((f) => f.size <= SONG_IMPORT_MAX_BYTES), t("worship.validation.import_file_size")),
    folder_id: z.string(),
  });
}

export function createSongFolderSchema(t: Translate) {
  return z.object({
    name: z.string().trim().min(1, t("worship.validation.name_required")).max(60, t("worship.validation.folder_name_max")),
  });
}
