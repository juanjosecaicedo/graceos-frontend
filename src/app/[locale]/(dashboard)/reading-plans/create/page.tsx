"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { ReadingPlanForm } from "@/modules/reading-plans/components/reading-plan-form";
import { useReadingPlansMutations } from "@/modules/reading-plans/hooks/useReadingPlansMutations";

export default function CreateReadingPlanPage() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = useReadingPlansMutations();

  return (
    <LayoutPage
      title={t("reading_plans.create.title")}
      description={t("reading_plans.create.description")}
      permission_view={PERMISSIONS.READING_PLANS.CREATE}
      backUrl="/reading-plans"
      breadcrumbs={[
        { label: t("reading_plans.list.breadcrumb"), href: "/reading-plans" },
        { label: t("reading_plans.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("reading_plans.create.card_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ReadingPlanForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/reading-plans`)}
            onSubmit={async (data) => {
              const res = await create.mutateAsync(data);
              router.push(`/${locale}/reading-plans/${res.data.id}`);
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
