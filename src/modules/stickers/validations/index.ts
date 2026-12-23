import { z } from "zod";

type TFn = (key: string) => string;

export const STICKER_TYPES = ["image/png", "image/webp", "image/gif"];
export const STICKER_MAX_BYTES = 1024 * 1024;

export const createStickerPackSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(2, t("stickers.validation.name_min")).max(60, t("stickers.validation.name_max")),
    is_active: z.boolean(),
  });

export type StickerPackFormValues = z.infer<ReturnType<typeof createStickerPackSchema>>;

export const createStickerSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(1, t("stickers.validation.sticker_name_required")).max(60, t("stickers.validation.name_max")),
    image: z
      .instanceof(File, { message: t("stickers.validation.image_required") })
      .refine((f) => STICKER_TYPES.includes(f.type), t("stickers.validation.image_type"))
      .refine((f) => f.size <= STICKER_MAX_BYTES, t("stickers.validation.image_size")),
  });

export type StickerFormValues = z.infer<ReturnType<typeof createStickerSchema>>;
