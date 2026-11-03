'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { EmployeeForm } from "@/modules/employees/components/employee-form"
import { useTranslation } from "@/context/i18n-context"

export default function CreateEmployeePage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/employees", label: t("employees.title") },
        { label: t("employees.create.title") },
      ]}
      permission_view="create_employees"
      title={t("employees.create.title")}
      description={t("employees.create.description")}
      backUrl="/employees"
    >
      <EmployeeForm mode="create" />
    </LayoutPage>
  )
}
