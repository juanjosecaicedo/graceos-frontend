"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AttendanceContent } from "@/modules/attendances/components/attendance-content";
import { LayoutPage } from "../layoutPage";

export default function AttendancePage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.ATTENDANCE.VIEW}
      breadcrumbs={[{ label: t("attendance.page.breadcrumb"), href: "/attendance" }]}
      hideHeader
    >
      <AttendanceContent />
    </LayoutPage>
  );
}
