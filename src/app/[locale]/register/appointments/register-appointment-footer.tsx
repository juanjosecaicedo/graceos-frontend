"use client";

import { ShieldCheck } from "lucide-react";

interface Props {
  currentYear: number;
  t: (key: string) => string;
}

export function RegisterAppointmentFooter({ currentYear, t }: Props) {
  return (
    <div className="text-center space-y-2 text-xs text-muted-foreground pt-4 border-t border-border/40">
      <div className="flex items-center justify-center gap-1.5 font-medium">
        <ShieldCheck className="h-4 w-4 text-emerald-500" />
        <span>{t("register.appointments.footer.security")}</span>
      </div>
      <p>
        © {currentYear} {t("register.appointments.footer.company")}. {t("register.appointments.footer.rights")}
      </p>
    </div>
  );
}

