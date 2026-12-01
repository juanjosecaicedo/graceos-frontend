import { z } from "zod";

type TFn = (key: string) => string;

export const createGenerateCertificateSchema = (t: TFn) =>
  z.object({
    member_id: z
      .number({ message: t("donation_certificates.validation.member_required") })
      .min(1, t("donation_certificates.validation.member_required")),
    year: z
      .number({ message: t("donation_certificates.validation.year_invalid") })
      .int()
      .min(2000, t("donation_certificates.validation.year_invalid"))
      .max(2100, t("donation_certificates.validation.year_invalid")),
    send_notification: z.boolean(),
  });

export type GenerateCertificateFormValues = z.infer<
  ReturnType<typeof createGenerateCertificateSchema>
>;
