"use client";

import { EventRegistration } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";

export function RegistrationPaymentSummary({
  registration,
}: {
  registration: EventRegistration;
}) {
  const { t } = useTranslation();
  const balanceDue = Number(registration.balance_due ?? 0);
  const totalPaid = Number(registration.amount_paid ?? 0);
  const totalPrice = Number(registration.total_price ?? 0);
  const participantName =
    registration.registrant_type === "member" && registration.member
      ? `${registration.member.first_name} ${registration.member.last_name}`
      : registration.guest_name || t("events.registrations.registrant_guest_single");

  return (
    <div className="p-3 rounded-lg bg-muted/50 border space-y-1.5 text-sm">
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t("events.payment_modal.participant")}:</span>
        <span className="font-medium text-foreground">{participantName}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t("events.payment_modal.total_cost")}:</span>
        <span className="font-semibold">${totalPrice.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t("events.payment_modal.amount_paid")}:</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
          ${totalPaid.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
        </span>
      </div>
      <div className="flex justify-between pt-1 border-t border-border/60">
        <span className="font-medium text-foreground">{t("events.payment_modal.balance_due")}:</span>
        <span className="font-bold text-amber-600 dark:text-amber-400">
          ${balanceDue.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
}

