import { z } from "zod";

type TFn = (key: string) => string;

export const createPastoralVisitSchema = (t: TFn) =>
  z.object({
    member_id: z.number({ message: t("pastoral_visits.validation.member_required") }).min(1, t("pastoral_visits.validation.member_required")),
    assigned_member_id: z.number().optional(),
    visit_type: z.enum(["home_visit", "hospital", "phone_call", "counseling"]),
    reason: z.enum(["absence_alert", "new_member", "illness", "bereavement", "requested", "other"]),
    scheduled_at: z.string().optional(),
    notes: z.string().optional(),
  });

export type PastoralVisitFormValues = z.infer<ReturnType<typeof createPastoralVisitSchema>>;

export const createCompleteVisitSchema = (t: TFn) =>
  z.object({
    outcome: z.string().min(2, t("pastoral_visits.validation.outcome_min")),
    notes: z.string().optional(),
  });

export type CompleteVisitFormValues = z.infer<ReturnType<typeof createCompleteVisitSchema>>;
