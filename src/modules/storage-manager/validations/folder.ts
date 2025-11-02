import { z } from "zod";
import {COLOR} from "@/lib/validations";
import {baseQuerySchema, communicationTemplatesSchemaQuerySchema} from "@/lib/zod-validations";

export const folderSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  parentId: z.number().optional(),
  color: COLOR,
});

export type Folder = z.infer<typeof folderSchema>;

export const folderQuerySchema = baseQuerySchema.extend({});