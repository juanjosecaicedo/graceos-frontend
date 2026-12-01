"use client";

import { use } from "react";
import { LayoutPage } from "../../../layoutPage";
import { UserForm } from "@/modules/users/components/user-form";
import { useTranslation } from "@/context/i18n-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PERMISSIONS } from "@/lib/permissions";
import { useUserEditState } from "@/modules/users/hooks/useUserEditState";
import { UserPasswordDialog } from "@/modules/users/components/user-password-dialog";

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, locale } = useTranslation();
  const state = useUserEditState(id);

  return (
    <LayoutPage
      title={t("users.form.edit_title")}
      description={t("users.form.edit_description")}
      permission_view={PERMISSIONS.USERS.EDIT}
      backUrl={`/${locale}/users`}
      breadcrumbs={[
        { label: t("users.title"), href: `/${locale}/users` },
        { label: t("users.form.edit_title") },
      ]}
    >
      <div className="max-w-3xl mx-auto">
        {state.loadingUser ? (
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
              <CardTitle className="text-base font-semibold">{t("users.form.edit_title")}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {t("users.form.edit_description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <UserForm
                mode="edit"
                roles={state.roles}
                defaultValues={state.defaultValues}
                onSubmit={state.handleSubmit}
                isSubmitting={state.isSubmitting}
                onChangePassword={() => state.setIsDialogPasswordOpen(true)}
              />
            </CardContent>
          </Card>
        )}

        <UserPasswordDialog
          open={state.isDialogPasswordOpen}
          onOpenChange={state.setIsDialogPasswordOpen}
          userId={state.userData?.id}
        />
      </div>
    </LayoutPage>
  );
}
