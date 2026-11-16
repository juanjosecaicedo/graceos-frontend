"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { SermonForm } from "@/modules/sermons/components/sermon-form";
import { useSermon, useSermonsMutations } from "@/modules/sermons/hooks/useSermons";

export default function SermonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useSermon(id);
  const { update } = useSermonsMutations();
  const sermon = data?.data;
  const title = sermon?.attributes.title ?? t("sermons.detail.title");

  return (
    <LayoutPage
      title={isLoading ? t("common.loading") : title}
      description={isLoading ? "" : sermon?.attributes.speaker_name ?? ""}
      permission_view={PERMISSIONS.SERMONS.VIEW}
      backUrl="/sermons"
      breadcrumbs={[
        { label: t("sermons.list.breadcrumb"), href: "/sermons" },
        { label: isLoading ? "..." : title },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-lg" />
      ) : !sermon ? (
        <p className="text-muted-foreground">{t("sermons.detail.not_found")}</p>
      ) : hasPermission(PERMISSIONS.SERMONS.EDIT) ? (
        <Card><CardContent className="pt-6">
          <SermonForm
            initialData={sermon} isPending={update.isPending}
            onCancel={() => router.push(`/${locale}/sermons`)}
            onSubmit={async (d) => { await update.mutateAsync({ id: sermon.id, ...d }); }}
          />
        </CardContent></Card>
      ) : (
        <p className="text-sm text-muted-foreground">{sermon.attributes.description}</p>
      )}
    </LayoutPage>
  );
}
