import { z } from "zod";

const defaultT = (key: string) => key;

export const buildCommunicationTemplatesSchema = (
  t: (key: string) => string = defaultT,
) =>
  z.object({
    name: z
      .string()
      .min(1, t("communication_templates.validation.name_required")),
    church_id: z.number().optional(),
    type: z.enum(["email", "whatsapp"]),
    subject: z.string().optional(),
    content: z
      .string()
      .min(1, t("communication_templates.validation.content_required")),
    entity_type: z
      .string()
      .min(1, t("communication_templates.validation.entity_type_required")),
    locale: z
      .string()
      .min(1, t("communication_templates.validation.locale_required")),
    key: z
      .string()
      .min(1, t("communication_templates.validation.key_required")),
  });

export const communicationTemplatesSchema = buildCommunicationTemplatesSchema();

export type CommunicationTemplateFormData = z.infer<
  typeof communicationTemplatesSchema
>;

export const buildLoadDefaultTemplatesSchema = (
  t: (key: string) => string = defaultT,
) =>
  z.object({
    church_id: z
      .number()
      .min(1, t("communication_templates.validation.church_required")),
    locale: z
      .string()
      .min(1, t("communication_templates.validation.locale_required")),
  });

export const LoadDefaultTemplatesSchema = buildLoadDefaultTemplatesSchema();

export type LoadDefaultTemplatesFormData = z.infer<
  typeof LoadDefaultTemplatesSchema
>;
