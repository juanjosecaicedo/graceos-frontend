import { z } from 'zod';
import { baseQuerySchema } from "@/lib/zod-validations";

const validationMessages = {
  es: {
    name: "El nombre es obligatorio",
    folder: "La carpeta es obligatoria",
    url: "La url es obligatoria",
    extension: "La extensión del archivo es obligatoria",
    size: "El tamaño es obligatorio",
  },
  en: {
    name: "Name is required",
    folder: "Folder is required",
    url: "URL is required",
    extension: "File extension is required",
    size: "File size is required",
  },
} as const;

export const buildFileSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es;

  return z.object({
    name: z.string().min(1, messages.name),
    folderId: z.number().min(1, messages.folder),
    originalName: z.string().optional(),
    url: z.string().min(1, messages.url),
    fileType: z.string().optional(),
    fileExtension: z.string().min(1, messages.extension),
    size: z.number().min(1, messages.size),
    ownerChurchId: z.number().optional(),
  });
};

export const fileSchema = buildFileSchema();

export type File = z.infer<typeof fileSchema>;

export const fileQuerySchema = baseQuerySchema.extend({
  parentId: z.string().optional(),
  ownerChurchId: z.string().optional(),
});