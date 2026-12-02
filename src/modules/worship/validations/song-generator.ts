import { z } from "zod";
import { SONG_IMPORT_MAX_BYTES } from "./song-tools";

type Translate = (key: string) => string;

export const SONG_GENERATOR_MAX_TEXT = 100000;
export const SONG_GENERATOR_EXTENSIONS = ["txt", "cho", "crd", "chopro", "chordpro", "pro", "pdf"];

/** The generator reads either pasted text or one file, depending on the tab. */
export function createSongGeneratorSchema(t: Translate) {
  return z
    .object({
      mode: z.enum(["text", "file"]),
      text: z.string().max(SONG_GENERATOR_MAX_TEXT, t("worship.validation.generator_text_max")),
      file: z.custom<File | null>((v) => v === null || v instanceof File),
    })
    .superRefine((v, ctx) => {
      if (v.mode === "text" && !v.text.trim()) {
        ctx.addIssue({ code: "custom", path: ["text"], message: t("worship.validation.generator_text_required") });
      }
      if (v.mode !== "file") return;
      if (!v.file) {
        ctx.addIssue({ code: "custom", path: ["file"], message: t("worship.validation.generator_file_required") });
      } else if (!SONG_GENERATOR_EXTENSIONS.includes(v.file.name.split(".").pop()?.toLowerCase() ?? "")) {
        ctx.addIssue({ code: "custom", path: ["file"], message: t("worship.validation.generator_file_type") });
      } else if (v.file.size > SONG_IMPORT_MAX_BYTES) {
        ctx.addIssue({ code: "custom", path: ["file"], message: t("worship.validation.import_file_size") });
      }
    });
}

export type SongGeneratorValues = z.infer<ReturnType<typeof createSongGeneratorSchema>>;
