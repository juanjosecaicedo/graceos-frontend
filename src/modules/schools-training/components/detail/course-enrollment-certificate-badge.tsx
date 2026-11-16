"use client";

import { Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { CourseCertificateSummary } from "@/modules/schools-training/types";

export function CourseEnrollmentCertificateBadge({
  certificate,
}: {
  certificate?: CourseCertificateSummary | null;
}) {
  const { t } = useTranslation();

  if (!certificate) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs">
      <Badge variant="outline" className="gap-1 border-emerald-500/40 text-emerald-700 dark:text-emerald-400">
        <Award className="size-3" />
        {t("schools.enrollments.certificate_issued")}
      </Badge>
      <span className="font-mono text-[11px] text-foreground">
        {t("schools.enrollments.certificate_code")}: {certificate.certificate_code}
      </span>
    </div>
  );
}
