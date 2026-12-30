import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";
import { getVisitorCreateSchema } from "@/modules/members/validations/visitorValidation";

export const getScanCodeSchema = (t: TFunction) =>
  z.object({ qr_token: z.string().trim().min(1, t("attendances.scan.code_required")) });

export type ScanCodeFormValues = z.infer<ReturnType<typeof getScanCodeSchema>>;

/** What can be asked at the door; the rest is completed in the visitor's file. */
export const getQuickVisitorSchema = (t: TFunction) =>
  getVisitorCreateSchema(t).pick({ first_name: true, last_name: true, phone: true });

export type QuickVisitorFormValues = z.infer<ReturnType<typeof getQuickVisitorSchema>>;
