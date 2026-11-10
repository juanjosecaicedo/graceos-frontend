"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { Plus, QrCode, Users } from "lucide-react";

export function EventsToolbar() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
        <Button asChild variant="outline" size="sm">
          <Link href="/events/check-in">
            <QrCode data-icon="inline-start" />
            <span>{t("events.actions.qr_scanner")}</span>
          </Link>
        </Button>
      </PermissionGuard>
      <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.VIEW]}>
        <Button asChild variant="outline" size="sm">
          <Link href="/events/registrations">
            <Users data-icon="inline-start" />
            <span>{t("events.actions.registrations")}</span>
          </Link>
        </Button>
      </PermissionGuard>
      <PermissionGuard permissions={[PERMISSIONS.EVENTS.CREATE]}>
        <Button asChild size="sm">
          <Link href="/events/crear">
            <Plus data-icon="inline-start" />
            {t("events.form.btn_new")}
          </Link>
        </Button>
      </PermissionGuard>
    </div>
  );
}
