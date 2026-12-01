"use client";

import { EventRegistration } from "@/modules/events/types";
import { getRegistrationStatusBadge, getPaymentStatusBadge } from "@/modules/events/components/event-registrations-columns";
import { useTranslation } from "@/context/i18n-context";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, User, XCircle } from "lucide-react";

export interface ScannedResult {
  registration?: EventRegistration;
  status: "success" | "already_checked_in" | "payment_pending" | "error";
  message: string;
}

const STATUS_META = {
  success: { border: "border-emerald-500 bg-emerald-500/5 dark:bg-emerald-950/20", title: "events.scanner.status_success", iconBg: "bg-emerald-500", Icon: CheckCircle2 },
  already_checked_in: { border: "border-amber-500 bg-amber-500/5 dark:bg-amber-950/20", title: "events.scanner.status_already", iconBg: "bg-amber-500", Icon: AlertTriangle },
  payment_pending: { border: "border-amber-500 bg-amber-500/5 dark:bg-amber-950/20", title: "events.scanner.status_payment_pending", iconBg: "bg-amber-500", Icon: AlertTriangle },
  error: { border: "border-rose-500 bg-rose-500/5 dark:bg-rose-950/20", title: "events.scanner.status_error", iconBg: "bg-rose-500", Icon: XCircle },
} as const;

export function ScannedRegistrationCard({ result, onClear }: { result: ScannedResult; onClear: () => void }) {
  const { t } = useTranslation();
  const reg = result.registration;
  const meta = STATUS_META[result.status];
  const Icon = meta.Icon;
  const participantName = reg
    ? reg.registrant_type === "member" && reg.member
      ? `${reg.member.first_name} ${reg.member.last_name}`
      : reg.guest_name || t("events.registrations.registrant_guest_single")
    : null;

  return (
    <Card className={`border-2 transition-all duration-300 shadow-lg ${meta.border}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-full text-white ${meta.iconBg}`}><Icon className="h-6 w-6" /></div>
          <div>
            <CardTitle className="text-lg font-bold">{t(meta.title)}</CardTitle>
            <CardDescription className="text-sm font-medium">{result.message}</CardDescription>
          </div>
        </div>
      </CardHeader>
      {reg && (
        <CardContent className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-background/80 border text-sm">
            <div>
              <span className="text-xs text-muted-foreground uppercase font-semibold">{t("events.scanner.participant")}</span>
              <div className="flex items-center gap-2 mt-1">
                <User className="h-4 w-4 text-indigo-600" />
                <span className="font-bold text-base">{participantName}</span>
                <Badge variant="outline" className="text-[10px] uppercase font-mono">
                  {reg.registrant_type === "member" ? t("events.registrations.registrant_member_single") : t("events.registrations.registrant_guest_single")}
                </Badge>
              </div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground uppercase font-semibold">{t("events.scanner.code")}</span>
              <div className="font-mono font-bold text-base mt-1 text-indigo-600 dark:text-indigo-400">{reg.registration_code}</div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground uppercase font-semibold">{t("events.scanner.registration_status")}</span>
              <div className="mt-1">{getRegistrationStatusBadge(reg.status, t)}</div>
            </div>
            <div>
              <span className="text-xs text-muted-foreground uppercase font-semibold">{t("events.scanner.payment_status")}</span>
              <div className="mt-1">{getPaymentStatusBadge(reg.payment_status, reg.balance_due, t)}</div>
            </div>
          </div>
        </CardContent>
      )}
      <CardFooter className="pt-0 justify-end">
        <Button variant="outline" size="sm" onClick={onClear}>{t("events.scanner.scan_another")}</Button>
      </CardFooter>
    </Card>
  );
}
