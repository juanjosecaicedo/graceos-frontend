import { z } from "zod";
import { COLOR } from "@/lib/validations";

const validationMessages = {
  es: {
    name: "El nombre es obligatorio",
  },
  en: {
    name: "Name is required",
  },
} as const;

export const buildFolderSchema = (locale: keyof typeof validationMessages = "es") => {
  const messages = validationMessages[locale] ?? validationMessages.es;

  return z.object({
    name: z.string().min(1, messages.name),
    parent_id: z.number().optional(),
    color: COLOR.optional(),
  });
};

export const folderSchema = buildFolderSchema();

export type FolderFormData = z.infer<typeof folderSchema>;
