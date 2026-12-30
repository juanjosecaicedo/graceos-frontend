"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { getScanCodeSchema, type ScanCodeFormValues } from "../../validations";

/** For readers that type the code, or when there is no camera. */
export function ScanCodeForm({ onToken }: { onToken: (token: string) => Promise<void> }) {
  const { t } = useTranslation();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ScanCodeFormValues>({
    resolver: zodResolver(getScanCodeSchema(t)),
    defaultValues: { qr_token: "" },
  });

  const onSubmit = handleSubmit(async ({ qr_token }) => {
    await onToken(qr_token);
    reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="border-t pt-4">
      <Field data-invalid={!!errors.qr_token}>
        <FieldLabel htmlFor="scan-code">{t("attendances.scan.code")}</FieldLabel>
        <div className="flex gap-2">
          <Input id="scan-code" autoComplete="off" {...register("qr_token")} aria-invalid={!!errors.qr_token} className="h-11 text-base sm:h-10" />
          <Button type="submit" variant="outline" className="h-11 sm:h-10" disabled={isSubmitting}>{t("attendances.scan.submit")}</Button>
        </div>
        <FieldError errors={[errors.qr_token]} />
      </Field>
    </form>
  );
}
