"use client";

import { useRouter } from "next/navigation";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import { CalendarCheck, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "@/context/i18n-context";

export default function AppointmentLookupPage() {
  const { t } = useTranslation();
  const router = useRouter();

  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4 py-12">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
            <CalendarCheck className="h-4 w-4" />
            <span>{t("register.appointments.lookup.badge")}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-primary">
            {t("register.appointments.lookup.title")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t("register.appointments.lookup.description")}
          </p>
        </div>

        <PublicMemberLookupCard
          onSuccess={() => {
            router.push("/register/appointments");
          }}
        />

        <div className="text-center space-y-2 text-xs text-muted-foreground pt-4">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>{t("register.appointments.lookup.security")}</span>
          </div>
          <p>
            © {currentYear} {t("register.appointments.lookup.company")}. {t("register.appointments.lookup.rights")}
          </p>
        </div>
      </div>
    </div>
  );
}
