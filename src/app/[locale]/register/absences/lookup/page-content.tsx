"use client";

import { useRouter } from "next/navigation";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import { Palmtree, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";

export default function AbsenceLookupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [currentYear] = useState<number>(() => new Date().getFullYear());

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4 py-12">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
            <Palmtree className="h-4 w-4" />
            <span>{t("register.absences.lookup.badge")}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-primary">
            {t("register.absences.lookup.title")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t("register.absences.lookup.description")}
          </p>
        </div>

        <PublicMemberLookupCard
          onSuccess={(member) => {
            const isStaff = Boolean(member.is_pastor || member.is_employee);
            if (!isStaff) {
              toast.info(t("register.absences.lookup.not_staff"), { duration: 4000 });
            }
            router.push("/register/absences");
          }}
        />

        <div className="text-center space-y-2 text-xs text-muted-foreground pt-4">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>{t("register.absences.lookup.security")}</span>
          </div>
          <p>
            © {currentYear} {t("register.absences.lookup.company")}. {t("register.absences.lookup.rights")}
          </p>
        </div>
      </div>
    </div>
  );
}
