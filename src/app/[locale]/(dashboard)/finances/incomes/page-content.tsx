"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import IncomesContent from "@/modules/incomes/components/Incomes-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function IncomesPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[{ label: t("incomes.page.breadcrumb") }]}
      permission_view={PERMISSIONS.INCOMES.VIEW}
      title={t("incomes.page.title")}
      description={t("incomes.page.description")}
    >
      <IncomesContent />
    </LayoutPage>
  );
}
