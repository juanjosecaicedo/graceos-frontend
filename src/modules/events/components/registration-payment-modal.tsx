"use client";

import { useEffect, useMemo } from "react";
import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EventRegistration } from "@/modules/events/types";
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations";
import { getRegistrationPaymentSchema, RegistrationPaymentFormData } from "@/modules/events/validations";
import { RegistrationPaymentSummary } from "@/modules/events/components/registration-payment-summary";
import { useTranslation } from "@/context/i18n-context";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, DollarSign } from "lucide-react";

interface RegistrationPaymentModalProps {
  registration: EventRegistration | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RegistrationPaymentModal({ registration, open, onOpenChange }: RegistrationPaymentModalProps) {
  const { t } = useTranslation();
  const { recordPaymentRegistration } = useEventRegistrationMutations();
  const balanceDue = Number(registration?.balance_due ?? 0);
  const schema = useMemo(() => getRegistrationPaymentSchema(t, balanceDue), [t, balanceDue]);

  const form = useForm<RegistrationPaymentFormData>({
    resolver: zodResolver(schema) as Resolver<RegistrationPaymentFormData>,
    defaultValues: { amount: 0, notes: "" },
  });

  useEffect(() => {
    if (open) form.reset({ amount: balanceDue > 0 ? balanceDue : 0, notes: "" });
  }, [open, balanceDue, form]);

  if (!registration) return null;

  const onSubmit = async (values: RegistrationPaymentFormData) => {
    await recordPaymentRegistration.mutateAsync({ id: registration.id, amount: values.amount, notes: values.notes || undefined });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><DollarSign className="h-5 w-5" /></div>
            <div>
              <DialogTitle>{t("events.payment_modal.title")}</DialogTitle>
              <DialogDescription>{t("events.payment_modal.code_label")}: <span className="font-mono font-semibold text-foreground">{registration.registration_code}</span></DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
          <RegistrationPaymentSummary registration={registration} />
          <Controller control={form.control} name="amount" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex justify-between items-center">
                <FieldLabel htmlFor="payment_amount">{t("events.payment_modal.amount_label")}</FieldLabel>
                {balanceDue > 0 && (
                  <Button type="button" variant="ghost" size="xs" className="h-6 text-xs text-primary px-1" onClick={() => form.setValue("amount", balanceDue, { shouldValidate: true })}>
                    {t("events.payment_modal.pay_full", { amount: balanceDue.toLocaleString() })}
                  </Button>
                )}
              </div>
              <Input id="payment_amount" type="number" step="0.01" min="0" aria-invalid={fieldState.invalid} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller control={form.control} name="notes" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="payment_notes">{t("events.payment_modal.notes_label")}</FieldLabel>
              <Textarea id="payment_notes" rows={2} placeholder={t("events.payment_modal.notes_placeholder")} aria-invalid={fieldState.invalid} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={recordPaymentRegistration.isPending} className="gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {recordPaymentRegistration.isPending ? t("events.payment_modal.saving") : t("events.payment_modal.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
