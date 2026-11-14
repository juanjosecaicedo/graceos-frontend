"use client"

import { LayoutPage } from "../layoutPage"
import UsersContent from "@/modules/users/components/users-content"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function UsersPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("users.title")}
      description={t("users.description")}
      permission_view={PERMISSIONS.USERS.VIEW}
      breadcrumbs={[{ label: t("users.title"), href: "/users" }]}
      docsUrl="/docs/usuarios-roles"
    >
      <UsersContent />
    </LayoutPage>
  )
}
