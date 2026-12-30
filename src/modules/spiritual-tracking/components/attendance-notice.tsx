"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { SpiritualTrackingSummary } from "../types";

/** Without attendance records a low participation says nothing about the member. */
export function AttendanceNotice({ summary }: { summary: SpiritualTrackingSummary }) {
  const { t, locale } = useTranslation();
  const { without_attendance: missing, total_members: total } = summary;

  // Some gaps are normal; warn when they affect at least half of the church.
  if (total === 0 || missing / total < 0.5) return null;

  return (
    <section
      aria-label={t("spiritual_tracking_page.notice.label")}
      className="flex flex-col gap-3 rounded-xl bg-amber-500/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex gap-2.5 text-pretty">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-amber-800 dark:text-amber-200">
            {t("spiritual_tracking_page.notice.title", { missing, total })}
          </strong>{" "}
          {t("spiritual_tracking_page.notice.description")}
        </span>
      </p>
      <PermissionGuardedLink href={`/${locale}/attendance`} label={t("spiritual_tracking_page.notice.action")} />
    </section>
  );
}

function PermissionGuardedLink({ href, label }: { href: string; label: string }) {
  return (
    <PermissionGuard permissions={[PERMISSIONS.ATTENDANCE.CREATE]}>
      <Button asChild variant="outline" className="shrink-0">
        <Link href={href}>{label}</Link>
      </Button>
    </PermissionGuard>
  );
}
