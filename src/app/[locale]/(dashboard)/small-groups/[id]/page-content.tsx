"use client";

import { use } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { useSmallGroup } from "@/modules/small-groups/hooks/useSmallGroupsQueries";
import { SmallGroupDetailContent } from "@/modules/small-groups/components/small-group-detail-content";

export default function SmallGroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data, isLoading } = useSmallGroup(id);
  const group = data?.data;

  return (
    <LayoutPage
      title={isLoading ? t("common.loading") : group?.attributes.name ?? t("small_groups.detail.title")}
      description={isLoading ? "" : group?.attributes.church?.name ?? ""}
      permission_view={PERMISSIONS.SMALL_GROUPS.VIEW}
      backUrl="/small-groups"
      breadcrumbs={[
        { label: t("small_groups.list.breadcrumb"), href: "/small-groups" },
        { label: isLoading ? "..." : group?.attributes.name ?? t("small_groups.detail.title") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-lg" />
      ) : !group ? (
        <p className="text-muted-foreground">{t("small_groups.detail.not_found")}</p>
      ) : (
        <SmallGroupDetailContent group={group} />
      )}
    </LayoutPage>
  );
}
