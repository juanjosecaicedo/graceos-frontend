"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { TakeContent } from "@/modules/attendances/components/take/take-content";
import { LayoutPage } from "../../layoutPage";

export default function TakeAttendancePage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.ATTENDANCE.VIEW}
      breadcrumbs={[
        { label: t("attendance.page.breadcrumb"), href: "/attendance" },
        { label: t("attendances.take.breadcrumb") },
      ]}
      hideHeader
    >
      <TakeContent />
    </LayoutPage>
  );
}
