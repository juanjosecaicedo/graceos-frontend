import { z } from "zod";
import { COLOR } from "@/lib/validations";

export const folderSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  parent_id: z.number().optional(),
  color: COLOR.optional(),
});

export type FolderFormData = z.infer<typeof folderSchema>;
