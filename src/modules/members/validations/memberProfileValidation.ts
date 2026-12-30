import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const LINK_RELATIONSHIPS = ["spouse", "child", "parent", "sibling", "other"] as const;

export const getEmergencyContactSchema = (t: TFunction) =>
  z.object({
    // Older forms required a name, so people typed "-" to get past them.
    name: z.string().trim().regex(/\p{L}/u, t("members.profile.emergency.name_required")).max(100),
    phone: z.string().trim().refine((value) => value.replace(/\D/g, "").length >= 7, t("members.profile.emergency.phone_required")),
    relationship: z.string().trim().max(50),
  });

export const getLinkFamilySchema = (t: TFunction) =>
  z.object({
    relative_member_id: z.number({ error: t("members.profile.family.relative_required") }),
    relationship: z.enum(LINK_RELATIONSHIPS, { error: t("members.profile.family.relationship_required") }),
  });

export type EmergencyContactFormData = z.infer<ReturnType<typeof getEmergencyContactSchema>>;
export type LinkFamilyFormData = z.infer<ReturnType<typeof getLinkFamilySchema>>;
