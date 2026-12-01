"use client"

import { useTranslation } from '@/context/i18n-context'
import { LayoutPage } from "../layoutPage"
import AttendancesContent from "@/modules/attendances/components/attendances-content"

export default function AttendancePage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t('attendance.page.title')}
      description={t('attendance.page.description')}
      permission_view="view_attendance"
      breadcrumbs={[{ label: t('attendance.page.breadcrumb'), href: '/attendance' }]}
    >
      <AttendancesContent />
    </LayoutPage>
  )
}