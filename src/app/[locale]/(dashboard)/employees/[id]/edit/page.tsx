'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { EmployeeForm } from "@/modules/employees/components/employee-form"
import { useEmployee } from "@/modules/employees/hooks/useEmployeesQueries"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  params: Promise<{ id: string }>
}

function EditContent({ employeeId }: { employeeId: string }) {
  const { t } = useTranslation()
  const { data, isLoading } = useEmployee(employeeId)

  if (isLoading) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        {t("employees.edit.loading")}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        {t("employees.edit.not_found")}
      </div>
    )
  }

  return <EmployeeForm employee={data} mode="edit" />
}

export default function EditEmployeePage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/employees", label: t("employees.title") },
        { href: `/employees/${id}`, label: t("employees.detail.breadcrumb") },
        { label: t("employees.edit.title") },
      ]}
      permission_view="edit_employees"
      title={t("employees.edit.title")}
      description={t("employees.edit.description")}
      backUrl={`/employees/${id}`}
    >
      <EditContent employeeId={id} />
    </LayoutPage>
  )
}
