"use client";

import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { PlansContent } from "@/modules/worship/components/plans/plans-content";
import { LayoutPage } from "../layoutPage";

export default function WorshipPlansPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={[PERMISSIONS.WORSHIP.VIEW, PERMISSIONS.WORSHIP.MANAGE]}
      title={t("worship.title")}
      description={t("worship.description")}
      docsUrl="/docs/alabanza"
      breadcrumbs={[{ label: t("worship.title") }]}
    >
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <PlansContent />
      </Suspense>
    </LayoutPage>
  );
}
