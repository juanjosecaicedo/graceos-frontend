"use client";

import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { EventRegistration } from "@/modules/events/types";
import { DollarSign, UserCheck } from "lucide-react";

interface RegistrationRowActionsProps {
  reg: EventRegistration;
  onCheckIn: (reg: EventRegistration) => void;
  onOpenPaymentModal: (reg: EventRegistration) => void;
  t: (key: string) => string;
}

export function RegistrationRowActions({
  reg,
  onCheckIn,
  onOpenPaymentModal,
  t,
}: RegistrationRowActionsProps) {
  const isAttended = String(reg.status).toLowerCase() === "attended";
  const hasBalance = reg.balance_due > 0;

  return (
    <div className="flex items-center gap-1.5 justify-end">
      {!isAttended && (
        <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
          <Button
            variant="outline"
            size="xs"
            className="h-8 gap-1 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
            onClick={(e) => {
              e.stopPropagation();
              onCheckIn(reg);
            }}
          >
            <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
            <span>{t("events.registrations.actions.checkin")}</span>
          </Button>
        </PermissionGuard>
      )}
      {hasBalance && (
        <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.EDIT]}>
          <Button
            variant="outline"
            size="xs"
            className="h-8 gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPaymentModal(reg);
            }}
          >
            <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
            <span>{t("events.registrations.actions.pay")}</span>
          </Button>
        </PermissionGuard>
      )}
    </div>
  );
}
