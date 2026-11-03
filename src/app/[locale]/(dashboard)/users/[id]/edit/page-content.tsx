"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "../../../layoutPage";
import { UserForm } from "@/modules/users/components/user-form";
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations";
import { userApi } from "@/modules/users/api-client/users";
import type {
  Role,
  PaginatedResponse,
  UserResource,
} from "@/modules/users/types";
import type {
  UserFormData,
  UserPasswordFormData,
} from "@/modules/users/validations";
import { userPasswordSchema } from "@/modules/users/validations";
import { useTranslation } from "@/context/i18n-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import PasswordField from "@/components/password-field";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PERMISSIONS } from "@/lib/permissions";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export default function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation();
  const router = useRouter();
  const { update } = useUsersMutations();

  const [roles, setRoles] = useState<Role[]>([]);
  const [userData, setUserData] = useState<UserResource | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await fetch("/api/roles/field");
        if (!response.ok) throw new Error("Failed to fetch roles");
        const data: PaginatedResponse<Role> = await response.json();
        setRoles(data.data);
      } catch {
        toast.error(t("common.error"), {
          description: t("users.messages.fetch_roles_error"),
        });
      }
    };

    const fetchUser = async () => {
      try {
        setLoadingUser(true);
        const user = await userApi.get(id);
        setUserData(user);
      } catch {
        toast.error(t("common.error"), {
          description: "Error al cargar el usuario",
        });
        router.push("/users");
      } finally {
        setLoadingUser(false);
      }
    };

    fetchRoles();
    fetchUser();
  }, [id, router, t]);

  const formPassword = useForm<UserPasswordFormData>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmitPassword = async (data: UserPasswordFormData) => {
    if (!userData) return;
    try {
      const response = await fetch(`/api/users/${userData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update password");
      toast.success(t("users.messages.password_updated"), {
        description: t("users.messages.password_updated_desc"),
      });
      setIsDialogPasswordOpen(false);
      formPassword.reset({ password: "", confirmPassword: "" });
    } catch {
      toast.error(t("common.error"), {
        description: t("users.messages.password_update_error"),
      });
    }
  };

  const handleSubmit = async (data: UserFormData) => {
    if (!userData) return;
    await update.mutateAsync({
      id: userData.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      color: data.color,
      is_system: data.is_system,
      request_new_password: data.request_new_password,
      roles: data.roles,
    });
    router.push("/users");
  };

  const defaultValues: Partial<UserFormData> = userData
    ? {
        name: userData.attributes.name,
        email: userData.attributes.email,
        phone: userData.attributes.phone || "",
        roles: userData.attributes.roles?.map((r) => r.name) ?? [],
        color: userData.attributes.color || "#3B82F6",
        is_system: userData.attributes.is_system || false,
        request_new_password: userData.attributes.request_new_password || false,
        notes: "",
      }
    : {};

  return (
    <LayoutPage
      title={t("users.form.edit_title")}
      description={t("users.form.edit_description")}
      permission_view={PERMISSIONS.USERS.EDIT}
      backUrl="/users"
      breadcrumbs={[
        { label: t("users.title"), href: "/users" },
        { label: t("users.form.edit_title") },
      ]}
    >
      <div className="max-w-3xl mx-auto">
        {loadingUser ? (
          <Card className="border-border/80 shadow-2xs">
            <CardHeader className="border-b border-border/40 pb-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="pt-6 flex flex-col gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/80 shadow-2xs">
            <CardHeader className="border-b border-border/40 pb-4">
              <CardTitle className="text-base font-semibold">
                {t("users.form.edit_title")}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {t("users.form.edit_description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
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
        )}

        <Dialog
          open={isDialogPasswordOpen}
          onOpenChange={setIsDialogPasswordOpen}
        >
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={formPassword.handleSubmit(onSubmitPassword)}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-2">
                <PasswordField
                  control={formPassword.control}
                  name="password"
                  label={t("users.password_dialog.password")}
                  autoComplete="new-password"
                />
              </div>
              <div className="flex flex-col gap-2">
                <PasswordField
                  control={formPassword.control}
                  name="confirmPassword"
                  label={t("users.password_dialog.confirm_password")}
                  autoComplete="new-password"
                />
              </div>
              <DialogFooter className="pt-2">
                <Button
                  type="submit"
                  disabled={formPassword.formState.isSubmitting}
                >
                  {formPassword.formState.isSubmitting ? (
                    <>
                      <Spinner data-icon="inline-start" />
                      {t("users.form.saving")}
                    </>
                  ) : (
                    t("users.password_dialog.change_button")
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </LayoutPage>
  );
}
