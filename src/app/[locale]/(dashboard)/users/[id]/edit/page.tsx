"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { UserForm } from "@/modules/users/components/user-form"
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations"
import { userApi } from "@/modules/users/api-client/users"
import type { Role, PaginatedResponse, UserResource } from "@/modules/users/types"
import type { UserFormData, UserPasswordFormData } from "@/modules/users/validations"
import { userPasswordSchema } from "@/modules/users/validations"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import PasswordField from "@/components/forms/PasswordField"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

function EditUserContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { t } = useTranslation()
  const router = useRouter()
  const { toast } = useToast()
  const { update } = useUsersMutations()
  const { setBreadcrumbs } = useBreadcrumbs()

  const [roles, setRoles] = useState<Role[]>([])
  const [userData, setUserData] = useState<UserResource | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false)

  useEffect(() => {
    setBreadcrumbs([
      { label: t("users.title"), href: "/users" },
      { label: t("users.form.edit_title") },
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

    const fetchUser = async () => {
      try {
        setLoadingUser(true)
        const user = await userApi.get(id)
        setUserData(user)
      } catch {
        toast({
          title: t("common.error"),
          description: "Error al cargar el usuario",
          variant: "destructive",
        })
        router.push('/users')
      } finally {
        setLoadingUser(false)
      }
    }

    fetchRoles()
    fetchUser()
  }, [id, router, t, toast])

  const formPassword = useForm<UserPasswordFormData>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" }
  })

  const onSubmitPassword = async (data: UserPasswordFormData) => {
    if (!userData) return
    try {
      const response = await fetch(`/api/users/${userData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to update password')
      toast({
        title: t("users.messages.password_updated"),
        description: t("users.messages.password_updated_desc"),
      })
      setIsDialogPasswordOpen(false)
      formPassword.reset({ password: "", confirmPassword: "" })
    } catch {
      toast({
        title: t("common.error"),
        description: t("users.messages.password_update_error"),
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (data: UserFormData) => {
    if (!userData) return
    await update.mutateAsync({
      id: userData.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      color: data.color,
      is_system: data.is_system,
      request_new_password: data.request_new_password,
      roles: data.roles,
    })
    router.push('/users')
  }

  if (loadingUser) {
    return (
      <div className="">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  const defaultValues: Partial<UserFormData> = userData ? {
    name: userData.attributes.name,
    email: userData.attributes.email,
    phone: userData.attributes.phone || "",
    roles: userData.attributes.roles?.map((r) => r.name) ?? [],
    color: userData.attributes.color || "#3B82F6",
    is_system: userData.attributes.is_system || false,
    notes: "",
  } : {}

  return (
    <div className="my-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("users.form.edit_title")}</h1>
        <p className="text-muted-foreground">{t("users.form.edit_description")}</p>
      </div>
      <Card className="mt-5">
        <CardContent className="mt-5">
          <UserForm
            mode="edit"
            roles={roles}
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            isSubmitting={update.isPending}
            onChangePassword={() => setIsDialogPasswordOpen(true)}
          />
        </CardContent>
      </Card>

      <Dialog open={isDialogPasswordOpen} onOpenChange={setIsDialogPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
          </DialogHeader>
          <Form {...formPassword}>
            <form onSubmit={formPassword.handleSubmit(onSubmitPassword)} className="space-y-6">
              <div className="space-y-2">
                <PasswordField
                  control={formPassword.control}
                  name="password"
                  label={t("users.password_dialog.password")}
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <PasswordField
                  control={formPassword.control}
                  name="confirmPassword"
                  label={t("users.password_dialog.confirm_password")}
                  autoComplete="new-password"
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={formPassword.formState.isSubmitting}>
                  {formPassword.formState.isSubmitting
                    ? t("users.form.saving")
                    : t("users.password_dialog.change_button")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ProtectedRoute requiredPermissions={["edit_users"]}>
      <EditUserContent params={params} />
    </ProtectedRoute>
  )
}
