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

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ProfilePage() {
  const { user: authUser, isLoading: authLoading } = useAuth();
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

  // Use fresh profile data when available, fall back to auth session data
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
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mi Perfil</h1>
        <p className="text-muted-foreground text-sm">
          Gestiona tu información personal y configuración de cuenta
        </p>
      </div>

      {/* Hero card */}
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
                  <span className="sr-only">Activo</span>
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{name}</h2>
                {is_system && (
                  <Badge variant="default">
                    <Shield className="mr-1 size-3" data-icon="inline-start" />
                    Sistema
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
                  onClick={() =>
                    profileForm.reset({ name, email, phone, color })
                  }
                >
                  <Pencil data-icon="inline-start" />
                  Editar perfil
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                  <DialogHeader>
                    <DialogTitle>Editar perfil</DialogTitle>
                    <DialogDescription>
                      Actualiza tu información personal
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <Field>
                      <FieldLabel htmlFor="name">Nombre completo</FieldLabel>
                      <Input
                        id="name"
                        {...profileForm.register("name")}
                        placeholder="Tu nombre completo"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="email">
                        Correo electrónico
                      </FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        {...profileForm.register("email")}
                        placeholder="correo@ejemplo.com"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="phone">Teléfono</FieldLabel>
                      <Input
                        id="phone"
                        {...profileForm.register("phone")}
                        placeholder="+57 300 000 0000"
                      />
                    </Field>
                    <ColorSelectField
                      control={profileForm.control}
                      name="color"
                      label="Color de perfil"
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending && (
                        <Spinner className="mr-2 size-4" />
                      )}
                      Guardar cambios
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Información personal */}
      <Card>
        <CardHeader>
          <CardTitle>Información personal</CardTitle>
          <CardDescription>Tus datos básicos de perfil</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <User className="size-3.5" />
                Nombre
              </span>
              <span className="font-medium">{name || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Mail className="size-3.5" />
                Correo electrónico
              </span>
              <span className="font-medium">{email || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Phone className="size-3.5" />
                Teléfono
              </span>
              <span className="font-medium">{phone || "—"}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Shield className="size-3.5" />
                Rol
              </span>
              <span className="font-medium">{role_name}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contraseña */}
      <Card>
        <CardHeader>
          <CardTitle>Contraseña</CardTitle>
          <CardDescription>
            Cambia tu contraseña de acceso al sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                <Key className="size-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">Contraseña</p>
                <p className="text-xs text-muted-foreground">••••••••••••</p>
              </div>
            </div>
            <Dialog open={isPasswordOpen} onOpenChange={setIsPasswordOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Key data-icon="inline-start" />
                  Cambiar
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                  <DialogHeader>
                    <DialogTitle>Cambiar contraseña</DialogTitle>
                    <DialogDescription>
                      Ingresa tu contraseña actual y luego la nueva contraseña
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-4 py-4">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="current_password">
                        Contraseña actual
                      </Label>
                      <Input
                        id="current_password"
                        type="password"
                        {...passwordForm.register("current_password")}
                        placeholder="Tu contraseña actual"
                      />
                    </div>
                    <Separator />
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="new_password">Nueva contraseña</Label>
                      <Input
                        id="new_password"
                        type="password"
                        {...passwordForm.register("new_password")}
                        placeholder="Mínimo 8 caracteres"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="new_password_confirmation">
                        Confirmar nueva contraseña
                      </Label>
                      <Input
                        id="new_password_confirmation"
                        type="password"
                        {...passwordForm.register("new_password_confirmation")}
                        placeholder="Repite la nueva contraseña"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsPasswordOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={changePassword.isPending}>
                      {changePassword.isPending && (
                        <Spinner className="mr-2 size-4" />
                      )}
                      Cambiar contraseña
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Autenticación de dos factores */}
      <TwoFactorCard has2faEnabled={has_2fa_enabled} email={email} />

      {/* Sesiones activas */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Sesiones activas</CardTitle>
              <CardDescription>
                Dispositivos con sesión iniciada en tu cuenta
              </CardDescription>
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
                    Cerrar otras sesiones
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      ¿Cerrar todas las otras sesiones?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Todos los dispositivos excepto el actual serán
                      desconectados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => revokeAllSessions.mutate()}
                    >
                      Sí, cerrar sesiones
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
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-lg border p-4"
                >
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
              No hay sesiones activas
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center gap-4 rounded-lg border p-4"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                    <DeviceIcon device_name={session.device_name} />
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">
                        {session.device_name}
                      </span>
                      {session.is_current && (
                        <Badge variant="default" className="shrink-0 text-xs">
                          <CheckCircle
                            className="mr-1 size-3"
                            data-icon="inline-start"
                          />
                          Actual
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {session.last_used_at_human
                          ? `Última actividad ${session.last_used_at_human}`
                          : "Sin actividad reciente"}
                      </span>
                      <span>Creada {formatDate(session.created_at)}</span>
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
                          <span className="sr-only">Cerrar sesión</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            ¿Cerrar esta sesión?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            El dispositivo &quot;{session.device_name}&quot;
                            será desconectado.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => revokeSession.mutate(session.id)}
                          >
                            Cerrar sesión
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

      {/* Zona peligrosa */}
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-5" />
            Zona peligrosa
          </CardTitle>
          <CardDescription>
            Acciones irreversibles sobre tu cuenta
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Desactivar cuenta</p>
              <p className="text-xs text-muted-foreground">
                Tu cuenta será desactivada y todas las sesiones serán revocadas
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
                  Desactivar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Desactivar tu cuenta?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción desactivará tu cuenta y revocará todas las
                    sesiones activas. Perderás acceso al sistema inmediatamente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={handleDeleteAccount}
                  >
                    Sí, desactivar cuenta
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
