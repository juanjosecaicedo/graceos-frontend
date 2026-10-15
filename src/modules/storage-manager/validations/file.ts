import {z} from 'zod';
import {baseQuerySchema} from "@/lib/zod-validations";

export const fileSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  folderId: z.number().min(1, "La carpeta es obligatorio"),
  originalName: z.string().optional(),
  url: z.string().min(1, "La url es obligatoria"),
  fileType: z.string().optional(),
  fileExtension: z.string().min(1, "La extensión del archivo es obligatoria"),
  size: z.number().min(1, "El tamaño es obligatorio"),
  ownerChurchId: z.number().optional(),
});

export type File = z.infer<typeof fileSchema>;

export const fileQuerySchema = baseQuerySchema.extend({
  parentId: z.string().optional(),
  ownerChurchId: z.string().optional(),
});