"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { UserForm } from "@/modules/users/components/user-form"
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations"
import type { Role, PaginatedResponse } from "@/modules/users/types"
import type { UserFormData } from "@/modules/users/validations"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

function NewUserContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const { toast } = useToast()
  const { create } = useUsersMutations()
  const [roles, setRoles] = useState<Role[]>([])
  const { setBreadcrumbs } = useBreadcrumbs()

  useEffect(() => {
    setBreadcrumbs([
      { label: t("users.title"), href: "/users" },
      { label: t("users.form.create_title") },
    ])
  }, [t, setBreadcrumbs])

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
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("users.form.create_title")}</h1>
        <p className="text-muted-foreground">{t("users.form.create_description")}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("users.form.create_title")}</CardTitle>
          <CardDescription>{t("users.form.create_description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <UserForm
            mode="create"
            roles={roles}
            onSubmit={handleSubmit}
            isSubmitting={create.isPending}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default function NewUserPage() {
  return (
    <ProtectedRoute requiredPermissions={["create_users"]}>
      <NewUserContent />
    </ProtectedRoute>
  )
}
