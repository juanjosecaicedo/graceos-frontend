"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { signOut } from "next-auth/react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  User,
  Mail,
  Phone,
  Shield,
  Key,
  Monitor,
  Smartphone,
  Trash2,
  LogOut,
  CheckCircle,
  Clock,
  AlertTriangle,
  Pencil,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useProfileQuery } from "@/modules/profile/hooks/useProfileQuery";
import { useSessionsQuery } from "@/modules/profile/hooks/useSessionsQuery";
import { useProfileMutations } from "@/modules/profile/hooks/useProfileMutations";
import { TwoFactorCard } from "@/modules/profile/components/two-factor-card";
import { ColorSelectField } from "@/components/form/color-select-field";
import { Field, FieldLabel } from "@/components/ui/field";
import { authKeys } from "@/lib/cache/auth-keys";
import { profileKeys } from "@/lib/cache/profile-keys";
import type { UpdateProfileData, ChangePasswordData } from "@/types/profile";

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function DeviceIcon({ device_name }: { device_name: string }) {
  const lower = device_name.toLowerCase();
  if (
    lower.includes("mobile") ||
    lower.includes("android") ||
    lower.includes("iphone")
  ) {
    return <Smartphone className="size-4 text-muted-foreground" />;
  }
  return <Monitor className="size-4 text-muted-foreground" />;
}

function formatDate(dateStr: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateStr));
}

export default function ProfilePage() {
  const { user: authUser, isLoading: authLoading } = useAuth();
  const { locale, t } = useTranslation();
  const { data: profile, isLoading: profileLoading } = useProfileQuery();
  const { data: sessionsData, isLoading: sessionsLoading } = useSessionsQuery();
  const {
    updateProfile,
    changePassword,
    revokeSession,
    revokeAllSessions,
    deleteAccount,
  } = useProfileMutations();
  const queryClient = useQueryClient();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const name = profile?.name ?? authUser?.name ?? "";
  const email = profile?.email ?? authUser?.email ?? "";
  const phone = profile?.phone ?? authUser?.phone ?? "";
  const color = profile?.color ?? authUser?.color ?? "#3B82F6";
  const avatar = profile?.avatar ?? authUser?.avatar ?? undefined;
  const is_active = profile?.is_active ?? authUser?.is_active ?? false;
  const has_2fa_enabled =
    profile?.has_2fa_enabled ?? authUser?.has_2fa_enabled ?? false;
  const is_system = authUser?.is_system ?? false;
  const role = authUser?.role;
  const role_name = profile?.roles?.[0]?.name ?? role?.name ?? "—";

  const profileForm = useForm<UpdateProfileData>({
    defaultValues: { name, email, phone, color },
  });

  const passwordForm = useForm<ChangePasswordData>({
    defaultValues: {
      current_password: "",
      new_password: "",
      new_password_confirmation: "",
    },
  });

  const onProfileSubmit = async (data: UpdateProfileData) => {
    await updateProfile.mutateAsync(data);
    setIsEditOpen(false);
    queryClient.invalidateQueries({ queryKey: authKeys.me() });
    queryClient.invalidateQueries({ queryKey: profileKeys.detail() });
  };

  const onPasswordSubmit = async (data: ChangePasswordData) => {
    await changePassword.mutateAsync(data);
    setIsPasswordOpen(false);
    passwordForm.reset();
  };

  const handleDeleteAccount = async () => {
    await deleteAccount.mutateAsync();
    await signOut({ callbackUrl: "/" });
  };

  const sessions = sessionsData?.data ?? [];

  if (authLoading || profileLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t("profile.page.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("profile.page.description")}</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <div className="relative shrink-0">
              <Avatar className="size-24 ring-2 ring-border ring-offset-2">
                <AvatarImage src={avatar} alt={name} />
                <AvatarFallback
                  className="text-xl font-semibold"
                  style={{ backgroundColor: color, color: "#fff" }}
                >
                  {name ? getInitials(name) : "?"}
                </AvatarFallback>
              </Avatar>
              {is_active && (
                <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-background">
                  <span className="sr-only">{t("profile.status.active")}</span>
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{name}</h2>
                {is_system && (
                  <Badge variant="default">
                    <Shield className="mr-1 size-3" data-icon="inline-start" />
                    {t("profile.status.system")}
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  {email}
                </span>
                {phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5" />
                    {phone}
                  </span>
                )}
              </div>
            </div>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => profileForm.reset({ name, email, phone, color })}
                >
                  <Pencil data-icon="inline-start" />
                  {t("profile.actions.edit_profile")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                  <DialogHeader>
                    <DialogTitle>{t("profile.forms.edit_profile.title")}</DialogTitle>
                    <DialogDescription>
                      {t("profile.forms.edit_profile.description")}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <Field>
                      <FieldLabel htmlFor="name">{t("profile.forms.edit_profile.full_name")}</FieldLabel>
                      <Input
                        id="name"
                        {...profileForm.register("name")}
                        placeholder={t("profile.forms.edit_profile.full_name_placeholder")}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="email">
                        {t("profile.forms.edit_profile.email")}
                      </FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        {...profileForm.register("email")}
                        placeholder={t("profile.forms.edit_profile.email_placeholder")}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="phone">{t("profile.forms.edit_profile.phone")}</FieldLabel>
                      <Input
                        id="phone"
                        {...profileForm.register("phone")}
                        placeholder={t("profile.forms.edit_profile.phone_placeholder")}
                      />
                    </Field>
                    <ColorSelectField
                      control={profileForm.control}
                      name="color"
                      label={t("profile.forms.edit_profile.color")}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditOpen(false)}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending && <Spinner className="mr-2 size-4" />}
                      {t("profile.actions.save_changes")}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("profile.sections.personal.title")}</CardTitle>
          <CardDescription>{t("profile.sections.personal.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <User className="size-3.5" />
                {t("profile.fields.name")}
              </span>
              <span className="font-medium">{name || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Mail className="size-3.5" />
                {t("profile.fields.email")}
              </span>
              <span className="font-medium">{email || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Phone className="size-3.5" />
                {t("profile.fields.phone")}
              </span>
              <span className="font-medium">{phone || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Shield className="size-3.5" />
                {t("profile.fields.role")}
              </span>
              <span className="font-medium">{role_name}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("profile.sections.password.title")}</CardTitle>
          <CardDescription>{t("profile.sections.password.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                <Key className="size-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">{t("profile.sections.password.label")}</p>
                <p className="text-xs text-muted-foreground">••••••••••••</p>
              </div>
            </div>
            <Dialog open={isPasswordOpen} onOpenChange={setIsPasswordOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Key data-icon="inline-start" />
                  {t("profile.actions.change")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                  <DialogHeader>
                    <DialogTitle>{t("profile.forms.password.title")}</DialogTitle>
                    <DialogDescription>
                      {t("profile.forms.password.description")}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="current_password">
                        {t("profile.forms.password.current")}
                      </Label>
                      <Input
                        id="current_password"
                        type="password"
                        {...passwordForm.register("current_password")}
                        placeholder={t("profile.forms.password.current_placeholder")}
                      />
                    </div>
                    <Separator />
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="new_password">{t("profile.forms.password.new")}</Label>
                      <Input
                        id="new_password"
                        type="password"
                        {...passwordForm.register("new_password")}
                        placeholder={t("profile.forms.password.new_placeholder")}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="new_password_confirmation">
                        {t("profile.forms.password.confirm")}
                      </Label>
                      <Input
                        id="new_password_confirmation"
                        type="password"
                        {...passwordForm.register("new_password_confirmation")}
                        placeholder={t("profile.forms.password.confirm_placeholder")}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsPasswordOpen(false)}
                    >
                      {t("common.cancel")}
                    </Button>
                    <Button type="submit" disabled={changePassword.isPending}>
                      {changePassword.isPending && <Spinner className="mr-2 size-4" />}
                      {t("profile.actions.change_password")}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <TwoFactorCard has2faEnabled={has_2fa_enabled} email={email} />

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{t("profile.sections.sessions.title")}</CardTitle>
              <CardDescription>{t("profile.sections.sessions.description")}</CardDescription>
            </div>
            {sessions.filter((s) => !s.is_current).length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={revokeAllSessions.isPending}
                  >
                    {revokeAllSessions.isPending ? (
                      <Spinner className="mr-2 size-4" />
                    ) : (
                      <LogOut data-icon="inline-start" />
                    )}
                    {t("profile.actions.revoke_other_sessions")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("profile.dialogs.revoke_all.title")}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("profile.dialogs.revoke_all.description")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => revokeAllSessions.mutate()}>
                      {t("profile.dialogs.revoke_all.confirm")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {sessionsLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 rounded-lg border p-4">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              {t("profile.sections.sessions.empty")}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {sessions.map((session) => (
                <div key={session.id} className="flex items-center gap-4 rounded-lg border p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                    <DeviceIcon device_name={session.device_name} />
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">{session.device_name}</span>
                      {session.is_current && (
                        <Badge variant="default" className="shrink-0 text-xs">
                          <CheckCircle className="mr-1 size-3" data-icon="inline-start" />
                          {t("profile.sections.sessions.current")}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {session.last_used_at_human || t("profile.sections.sessions.inactive")}
                      </span>
                      <span>
                        {t("profile.sections.sessions.created", {
                          date: formatDate(session.created_at, locale),
                        })}
                      </span>
                    </div>
                  </div>
                  {!session.is_current && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          disabled={revokeSession.isPending}
                        >
                          <LogOut className="size-4" />
                          <span className="sr-only">{t("profile.actions.logout_session")}</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {t("profile.dialogs.revoke_session.title")}
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {t("profile.dialogs.revoke_session.description", {
                              device: session.device_name,
                            })}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                          <AlertDialogAction onClick={() => revokeSession.mutate(session.id)}>
                            {t("profile.dialogs.revoke_session.confirm")}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-5" />
            {t("profile.sections.danger.title")}
          </CardTitle>
          <CardDescription>{t("profile.sections.danger.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">{t("profile.sections.danger.deactivate_account")}</p>
              <p className="text-xs text-muted-foreground">
                {t("profile.sections.danger.deactivate_description")}
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleteAccount.isPending}
                >
                  {deleteAccount.isPending ? (
                    <Spinner className="mr-2 size-4" />
                  ) : (
                    <Trash2 data-icon="inline-start" />
                  )}
                  {t("profile.actions.deactivate")}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t("profile.dialogs.deactivate.title")}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("profile.dialogs.deactivate.description")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={handleDeleteAccount}
                  >
                    {t("profile.dialogs.deactivate.confirm")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-8">
            <Skeleton className="size-24 rounded-full" />
            <div className="flex flex-col gap-2 flex-1">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-36" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-14 w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  );
}
