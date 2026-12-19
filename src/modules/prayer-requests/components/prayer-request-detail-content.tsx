"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { PrayerRequestResource } from "../types";
import { usePrayerRequestsMutations } from "../hooks/usePrayerRequestsMutations";
import { PrayerRequestDetailMainCard } from "./prayer-request-detail-main-card";
import { PrayerRequestDetailSidebar } from "./prayer-request-detail-sidebar";
import { PrayerRequestAnswerDialog } from "./prayer-request-answer-dialog";
import { PrayerRequestActivityTabs } from "./prayer-request-activity-tabs";
import { PrayerRequestWallCard } from "./prayer-request-wall-card";

export function PrayerRequestDetailContent({
  request,
}: {
  request: PrayerRequestResource;
}) {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();

  const canEdit = hasPermission(PERMISSIONS.PRAYER_REQUESTS.EDIT);
  const canModerate = hasPermission(PERMISSIONS.PRAYER_REQUESTS.MODERATE);
  const canDelete = hasPermission(PERMISSIONS.PRAYER_REQUESTS.DELETE);

  const [answerOpen, setAnswerOpen] = useState(false);
  const { destroy, moderate, answer, update, isLoading } = usePrayerRequestsMutations();
  const dateFnsLocale = locale === "es" ? es : enUS;

  const formatDate = (val: string | null | undefined): string => {
    if (!val) return "—";
    try {
      return format(new Date(val), "dd MMM yyyy, HH:mm", { locale: dateFnsLocale });
    } catch {
      return val;
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6 lg:col-span-2">
          <PrayerRequestDetailMainCard request={request} formatDate={formatDate} t={t} />
          <PrayerRequestActivityTabs request={request} formatDate={formatDate} />
        </div>
        <div className="space-y-4">
        <PrayerRequestDetailSidebar
          request={request}
          canEdit={canEdit}
          canModerate={canModerate}
          canDelete={canDelete}
          isMutating={isLoading}
          onOpenAnswer={() => setAnswerOpen(true)}
          onModerate={(action) => moderate.mutate({ id: request.id, action })}
          onDelete={async () => {
            await destroy.mutateAsync(request.id);
            router.push(`/${locale}/prayer-requests`);
          }}
          formatDate={formatDate}
          t={t}
        />
        <PrayerRequestWallCard
          request={request} canEdit={canEdit} isMutating={isLoading} formatDate={formatDate}
          onToggleUrgent={(is_urgent) => update.mutate({ id: request.id, is_urgent })}
        />
        </div>
      </div>

      <PrayerRequestAnswerDialog
        open={answerOpen}
        onOpenChange={setAnswerOpen}
        request={request}
        isPending={answer.isPending}
        onConfirm={async (id, data) => {
          await answer.mutateAsync({ id, ...data });
        }}
      />
    </>
  );
}
