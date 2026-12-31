"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export function NewRecordButton({ isSeries }: { isSeries: boolean }) {
  const { t, locale } = useTranslation();
  const [href, label] = isSeries
    ? [`/${locale}/sermons/series/create`, t("sermons.series.new_button")]
    : [`/${locale}/sermons/create`, t("sermons.list.new_button")];

  return (
    <PermissionGuard permissions={[PERMISSIONS.SERMONS.CREATE]}>
      <Button asChild className="h-11 w-full px-4 font-semibold sm:h-10 sm:w-auto"><Link href={href}>{label}</Link></Button>
    </PermissionGuard>
  );
}
