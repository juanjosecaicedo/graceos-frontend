"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { PlanCreateForm } from "@/modules/worship/components/plans/plan-create-form";
import { LayoutPage } from "../../../layoutPage";

export default function WorshipPlanCreatePage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.plans.create.title")}
      description={t("worship.plans.create.description")}
      backUrl={`/${locale}/worship`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.plans.create.title") },
      ]}
    >
      <PlanCreateForm />
    </LayoutPage>
  );
}
