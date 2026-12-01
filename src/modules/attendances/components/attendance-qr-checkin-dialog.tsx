"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { ServiceResource } from "@/modules/services/types";
import { EventResource } from "@/modules/events/types";
import { useAttendancesMutations } from "../hooks/useAttendancesMutations";
import { getScanQrSchema, ScanQrFormData } from "../validations";

export function AttendanceQrCheckinDialog({ services, events }: { services: ServiceResource[]; events: EventResource[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [targetType, setTargetType] = useState<"service" | "event">("service");
  const { scanQr } = useAttendancesMutations();

  const form = useForm<ScanQrFormData>({
    resolver: zodResolver(getScanQrSchema(t)),
    defaultValues: { qr_token: "", service_id: undefined, event_id: undefined, date: "" },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await scanQr.mutateAsync({
      qr_token: values.qr_token.trim(),
      service_id: targetType === "service" ? values.service_id ?? undefined : undefined,
      event_id: targetType === "event" ? values.event_id ?? undefined : undefined,
      date: values.date || undefined,
    });
    form.setValue("qr_token", "");
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5"><QrCode className="h-4 w-4" />{t("attendances.qr_checkin.button")}</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>{t("attendances.qr_checkin.title")}</DialogTitle>
          <DialogDescription>{t("attendances.qr_checkin.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={targetType === "service" ? "default" : "outline"} onClick={() => { setTargetType("service"); form.setValue("event_id", undefined); }}>{t("attendances.qr_checkin.type_service")}</Button>
            <Button type="button" size="sm" variant={targetType === "event" ? "default" : "outline"} onClick={() => { setTargetType("event"); form.setValue("service_id", undefined); }}>{t("attendances.qr_checkin.type_event")}</Button>
          </div>
          <FieldGroup>
            {targetType === "service" ? (
              <Controller control={form.control} name="service_id" render={({ field }) => (
                <Field>
                  <FieldLabel>{t("attendances.qr_checkin.service_label")}</FieldLabel>
                  <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger><SelectValue placeholder={t("attendances.qr_checkin.service_placeholder")} /></SelectTrigger>
                    <SelectContent>{services.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.attributes.name}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              )} />
            ) : (
              <Controller control={form.control} name="event_id" render={({ field }) => (
                <Field>
                  <FieldLabel>{t("attendances.qr_checkin.event_label")}</FieldLabel>
                  <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger><SelectValue placeholder={t("attendances.qr_checkin.event_placeholder")} /></SelectTrigger>
                    <SelectContent>{events.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.attributes.title}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
              )} />
            )}
            <Controller control={form.control} name="date" render={({ field }) => (
              <Field><FieldLabel>{t("attendances.qr_checkin.date_label")}</FieldLabel><Input type="date" {...field} /></Field>
            )} />
            <Controller control={form.control} name="qr_token" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("attendances.qr_checkin.token_label")} *</FieldLabel>
                <Input {...field} autoFocus placeholder={t("attendances.qr_checkin.token_placeholder")} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </FieldGroup>
          {form.formState.errors.root && <p className="text-xs text-destructive">{form.formState.errors.root.message}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={scanQr.isPending}>{t("attendances.qr_checkin.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
