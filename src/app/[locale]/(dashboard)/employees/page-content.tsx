'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { EmployeesContent } from "@/modules/employees/components/employees-content"
import { useTranslation } from "@/context/i18n-context"

export default function EmployeesPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[{ label: t("employees.title") }]}
      permission_view="view_employees"
      title={t("employees.title")}
      description={t("employees.description")}
    >
      <EmployeesContent />
    </LayoutPage>
  )
}
