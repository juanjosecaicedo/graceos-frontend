"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { kidsCheckinApi } from "../../api-client/kids-checkin";
import { StationFamily } from "../../types";
import { ScanFormValues, createScanSchema } from "../../validations/station";

/** Hand-held QR scanners type the code and press Enter, so a focused input is enough. */
export function StationScanForm({ onFound }: { onFound: (family: StationFamily) => void }) {
  const { t } = useTranslation();
  const form = useForm<ScanFormValues>({ resolver: zodResolver(createScanSchema(t)), defaultValues: { qr_token: "" } });

  const submit = form.handleSubmit(async ({ qr_token }) => {
    try {
      const res = await kidsCheckinApi.scan(qr_token);
      form.reset();
      onFound(res.data);
    } catch (err) {
      toast.error(t("kids_checkin.station.scan_error"), { description: err instanceof Error ? err.message : undefined });
    }
  });

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Controller
            control={form.control}
            name="qr_token"
            render={({ field, fieldState }) => (
              <Field className="flex-1" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="qr_token">{t("kids_checkin.station.scan_label")}</FieldLabel>
                <Input {...field} id="qr_token" autoFocus autoComplete="off" className="h-12" aria-invalid={fieldState.invalid} />
                <FieldDescription>{t("kids_checkin.station.scan_hint")}</FieldDescription>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Button type="submit" className="h-12" disabled={form.formState.isSubmitting}>
            <QrCode className="mr-2 h-4 w-4" />
            {t("kids_checkin.station.scan_button")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
