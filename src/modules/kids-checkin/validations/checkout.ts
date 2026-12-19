import { z } from "zod";

type TFn = (key: string) => string;

/** Who is picking up: someone on the list, or a name a leader will review. */
export const createKidCheckoutSchema = (t: TFn, requireCode: boolean) =>
  z.object({
    code: requireCode
      ? z.string().trim().length(4, t("kids_checkin.validation.code_length"))
      : z.string().trim().optional(),
    person_id: z.number().nullable(),
    unlisted_name: z.string().trim().max(150, t("kids_checkin.validation.name_max")),
  }).refine((v) => v.person_id !== null || v.unlisted_name.length > 0, {
    path: ["person_id"],
    message: t("kids_checkin.validation.person_required"),
  });

export type KidCheckoutFormValues = z.infer<ReturnType<typeof createKidCheckoutSchema>>;
