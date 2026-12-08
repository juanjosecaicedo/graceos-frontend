import { z } from "zod";
import { COLOR } from "@/lib/validations";
import type { TFunction } from "@/context/i18n-context";

type Translate = TFunction;

export const buildFolderSchema = (t: Translate) =>
  z.object({
    name: z.string().trim().min(1, t("storage_manager.name_required")).max(50, t("storage_manager.name_max_folder")),
    parent_id: z.number().nullable().optional(),
    color: COLOR.optional(),
  });

export const buildRenameSchema = (t: Translate, max: number) =>
  z.object({
    name: z.string().trim().min(1, t("storage_manager.name_required")).max(max, t("storage_manager.name_max", { max })),
  });

export type FolderFormData = z.infer<ReturnType<typeof buildFolderSchema>>;
export type RenameFormData = z.infer<ReturnType<typeof buildRenameSchema>>;
