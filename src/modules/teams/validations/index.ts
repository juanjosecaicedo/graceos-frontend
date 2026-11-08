import { z } from "zod";
import { baseQuerySchema } from "@/lib/zod-validations/base";

export const getTeamSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(1, t("teams.validation.name_required")),
    color: z.string().min(1, t("teams.validation.color_required")),
    church_id: z.number().min(1, t("teams.validation.church_required")),
    apk_url: z.string().url(t("teams.validation.apk_url_invalid")).nullable().optional().or(z.literal("")),
  });

export const teamSchema = getTeamSchema((key) => key);

export const teamQuerySchema = baseQuerySchema.extend({
  church_id: z.string().optional(),
});

export type TeamFormData = z.infer<typeof teamSchema>;

