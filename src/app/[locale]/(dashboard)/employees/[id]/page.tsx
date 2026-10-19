'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { EmployeeDetailContent } from "@/modules/employees/components/employee-detail-content"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  params: Promise<{ id: string }>
}

export default function EmployeeDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/employees", label: t("employees.title") },
        { label: t("employees.detail.breadcrumb") },
      ]}
      permission_view="view_employees"
      title={t("employees.detail.title")}
      description={t("employees.detail.description")}
      backUrl="/employees"
    >
      <EmployeeDetailContent employeeId={id} />
    </LayoutPage>
  )
}
