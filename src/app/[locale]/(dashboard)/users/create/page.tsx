"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LayoutPage } from "../../layoutPage"
import { UserForm } from "@/modules/users/components/user-form"
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations"
import type { Role, PaginatedResponse } from "@/modules/users/types"
import type { UserFormData } from "@/modules/users/validations"
import { useTranslation } from "@/context/i18n-context"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PERMISSIONS } from "@/lib/permissions"

export default function CreateUserPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const { toast } = useToast()
  const { create } = useUsersMutations()

  const [roles, setRoles] = useState<Role[]>([])

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await fetch('/api/roles/field')
        if (!response.ok) throw new Error('Failed to fetch roles')
        const data: PaginatedResponse<Role> = await response.json()
        setRoles(data.data)
      } catch {
        toast({
          title: t("common.error"),
          description: t("users.messages.fetch_roles_error"),
          variant: "destructive",
        })
      }
    }
    fetchRoles()
  }, [t, toast])

  const handleSubmit = async (data: UserFormData) => {
    await create.mutateAsync({
      name: data.name,
      email: data.email,
      password: data.password!,
      password_confirmation: data.password_confirmation ?? data.password!,
      phone: data.phone,
      color: data.color,
      is_system: data.is_system,
      request_new_password: data.request_new_password,
      roles: data.roles,
    })
    router.push('/users')
  }

  return (
    <LayoutPage
      title={t("users.form.create_title")}
      description={t("users.form.create_description")}
      permission_view={PERMISSIONS.USERS.CREATE}
      backUrl="/users"
      breadcrumbs={[
        { label: t("users.title"), href: "/users" },
        { label: t("users.form.create_title") },
      ]}
    >
      <div className="max-w-3xl mx-auto">
        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="border-b border-border/40 pb-4">
            <CardTitle className="text-base font-semibold">{t("users.form.create_title")}</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">{t("users.form.create_description")}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <UserForm
              mode="create"
              roles={roles}
              onSubmit={handleSubmit}
              isSubmitting={create.isPending}
            />
          </CardContent>
        </Card>
      </div>
    </LayoutPage>
  )
}
