import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const AVATAR_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const getMemberAvatarSchema = (t: TFunction) =>
  z.discriminatedUnion("avatar_type", [
    z.object({
      avatar_type: z.literal("preset"),
      avatar_preset: z.string().min(1, { message: t("members.avatar.validation.preset_required") }),
      photo: z.any().optional(),
    }),
    z.object({
      avatar_type: z.literal("photo"),
      avatar_preset: z.string().optional(),
      photo: z
        .instanceof(File, { message: t("members.avatar.validation.photo_required") })
        .refine((file) => AVATAR_PHOTO_TYPES.includes(file.type), { message: t("members.avatar.validation.photo_type") })
        .refine((file) => file.size <= AVATAR_PHOTO_MAX_BYTES, { message: t("members.avatar.validation.photo_size") }),
    }),
  ]);

export type MemberAvatarFormData = z.infer<ReturnType<typeof getMemberAvatarSchema>>;
