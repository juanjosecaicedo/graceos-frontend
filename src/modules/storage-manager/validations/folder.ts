import { z } from "zod";
import {COLOR} from "@/lib/validations";
import {baseQuerySchema} from "@/lib/zod-validations/base";

export const folderSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  parentId: z.number().optional(),
  color: COLOR.optional(),
});

export type FolderFormData = z.infer<typeof folderSchema>;

export const folderQuerySchema = baseQuerySchema.extend({
  parentId: z.string().nullable(),
});