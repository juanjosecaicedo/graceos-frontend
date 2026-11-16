"use client";

import { use } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { usePrayerRequest } from "@/modules/prayer-requests/hooks/usePrayerRequestsQueries";
import { PrayerRequestDetailContent } from "@/modules/prayer-requests/components/prayer-request-detail-content";

function PrayerRequestDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Skeleton className="lg:col-span-2 h-64 w-full rounded-lg" />
      <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    </div>
  );
}

export default function PrayerRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data, isLoading } = usePrayerRequest(id);
  const request = data?.data;

  return (
    <LayoutPage
      title={isLoading ? t("common.loading") : request?.attributes.title ?? t("prayer_requests.detail.title")}
      description={isLoading ? "" : request?.attributes.church?.name ?? ""}
      permission_view={PERMISSIONS.PRAYER_REQUESTS.VIEW}
      backUrl="/prayer-requests"
      breadcrumbs={[
        { label: t("prayer_requests.list.breadcrumb"), href: "/prayer-requests" },
        { label: isLoading ? "..." : request?.attributes.title ?? t("prayer_requests.detail.title") },
      ]}
    >
      {isLoading ? (
        <PrayerRequestDetailSkeleton />
      ) : !request ? (
        <p className="text-muted-foreground">{t("prayer_requests.detail.not_found")}</p>
      ) : (
        <PrayerRequestDetailContent request={request} />
      )}
    </LayoutPage>
  );
}
