"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useSermon } from "../../hooks/useSermons";
import { SermonForm } from "./sermon-form";

export function EditSermon({ id }: { id: string }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, error, refetch } = useSermon(id);

  if (data) return <SermonForm sermon={data.data} isReadOnly={!hasPermission(PERMISSIONS.SERMONS.EDIT)} />;
  if (error) {
    const isMissing = (error as { status?: number }).status === 404;
    return <LoadError message={t(isMissing ? "sermons.form.not_found" : "sermons.form.load_error")} onRetry={() => refetch()} />;
  }
  return <Skeleton className="mx-auto h-[600px] w-full max-w-3xl rounded-xl" />;
}
