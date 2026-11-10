"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { CreateRegistrationDialog } from "@/modules/events/components/create-registration-dialog";
import { Download, QrCode } from "lucide-react";

interface RegistrationsToolbarProps {
  eventId?: string;
  isExporting: boolean;
  onExport: () => void;
  t: (key: string) => string;
}

export function RegistrationsToolbar({
  eventId,
  isExporting,
  onExport,
  t,
}: RegistrationsToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="gap-2 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
        >
          <Link href="/events/check-in">
            <QrCode className="h-4 w-4" />
            <span>{t("events.registrations.scanner_checkin")}</span>
          </Link>
        </Button>
      </PermissionGuard>
      <Button variant="outline" size="sm" className="gap-2" onClick={onExport} disabled={isExporting}>
        <Download className="h-4 w-4" />
        <span>
          {isExporting ? t("events.registrations.exporting") : t("events.registrations.export_button")}
        </span>
      </Button>
      <CreateRegistrationDialog defaultEventId={eventId} />
    </div>
  );
}
