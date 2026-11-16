"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { useGenerateDonationCertificate } from "../hooks/useDonationCertificates";
import { GenerateCertificateFormValues, createGenerateCertificateSchema } from "../validations";

export function GenerateCertificateDialog() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const generate = useGenerateDonationCertificate();
  const currentYear = new Date().getFullYear();

  const form = useForm<GenerateCertificateFormValues>({
    resolver: zodResolver(createGenerateCertificateSchema(t)),
    defaultValues: { member_id: 0, year: currentYear - 1, send_notification: true },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await generate.mutateAsync(values);
    setOpen(false);
    form.reset({ member_id: 0, year: currentYear - 1, send_notification: true });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <FilePlus2 className="h-4 w-4" />{t("donation_certificates.generate_dialog.button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{t("donation_certificates.generate_dialog.title")}</DialogTitle>
          <DialogDescription>{t("donation_certificates.generate_dialog.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup>
            <Controller control={form.control} name="member_id" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("donation_certificates.generate_dialog.member_label")} *</FieldLabel>
                <MemberComboboxField id={field.name} type="openField" value={field.value || null} onChange={(id) => field.onChange(id ?? 0)} placeholder={t("donation_certificates.generate_dialog.member_placeholder")} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller control={form.control} name="year" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("donation_certificates.generate_dialog.year_label")} *</FieldLabel>
                <Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller control={form.control} name="send_notification" render={({ field }) => (
              <Field className="flex flex-row items-center justify-between rounded-lg border p-3">
                <FieldLabel htmlFor={field.name} className="text-sm">{t("donation_certificates.generate_dialog.send_notification_label")}</FieldLabel>
                <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )} />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={generate.isPending}>{t("donation_certificates.generate_dialog.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
