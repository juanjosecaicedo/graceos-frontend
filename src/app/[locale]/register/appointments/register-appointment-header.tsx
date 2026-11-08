"use client";

import { CalendarCheck } from "lucide-react";

interface Props {
  t: (key: string) => string;
}

export function RegisterAppointmentHeader({ t }: Props) {
  return (
    <div className="text-center space-y-3">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
        <CalendarCheck className="h-4 w-4" />
        <span>{t("register.appointments.badge")}</span>
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-primary">
        {t("register.appointments.title")}
      </h1>
      <p className="text-lg text-muted-foreground max-w-xl mx-auto">
        {t("register.appointments.description")}
      </p>
    </div>
  );
}

