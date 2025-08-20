"use client"

import {useState, useEffect} from "react"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {Button} from "@/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {Badge} from "@/components/ui/badge"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Separator} from "@/components/ui/separator"
import {User, Mail, Phone, MapPin, Calendar, Shield, Camera, Key, Bell, Palette} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {
  profileSchema,
  changePasswordSchema,
  type ProfileFormData,
  type ChangePasswordFormData,
} from "@/lib/validations"
import {ColorSelectField} from "@/components/forms/ColorSelectField"
import {Textarea} from "@/components/ui/textarea"
import {useAuth} from "@/context/auth-context";
import {Form} from "@/components/ui/form";

// NOTA: Se eliminan datos mock. La información vendrá del contexto de autenticación (useAuth).

export default function ProfilePage() {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false)
  const {toast} = useToast()

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      color: "#3B82F6",
    },
  })

  const passwordForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const onProfileSubmit = async (data: ProfileFormData) => {
    console.log(data)
    if (!user) return
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error ? JSON.stringify(err.error) : "No se pudo actualizar el perfil")
      }
      toast({
        title: "Perfil actualizado",
        description: "Tu información personal ha sido actualizada exitosamente.",
      })
      setIsEditDialogOpen(false)
      // Recargar para reflejar cambios del usuario en el contexto
      if (typeof window !== "undefined") {
        window.location.reload()
      }
    } catch (e: any) {
      toast({
        title: "Error al actualizar",
        description: e?.message || "Ocurrió un error al actualizar tu perfil",
        variant: "destructive" as any,
      })
    }
  }

  const onPasswordSubmit = async (data: ChangePasswordFormData) => {
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || "No se pudo cambiar la contraseña")
      }
      toast({
        title: "Contraseña actualizada",
        description: "Tu contraseña ha sido cambiada exitosamente.",
      })
      setIsPasswordDialogOpen(false)
      passwordForm.reset()
    } catch (e: any) {
      toast({
        title: "Error al cambiar la contraseña",
        description: e?.message || "Ocurrió un error al cambiar tu contraseña",
        variant: "destructive" as any,
      })
    }
  }

  const handleAvatarUpload = () => {
    toast({
      title: "Foto actualizada",
      description: "Tu foto de perfil ha sido actualizada exitosamente.",
    })
    setIsAvatarDialogOpen(false)
  }

  const {user} = useAuth()

  // Cargar datos del usuario en el formulario cuando estén disponibles
  useEffect(() => {
    if (user) {
      profileForm.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        color: user.color || "#3B82F6",
      })
    }
  }, [user])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mi Perfil</h1>
          <p className="text-muted-foreground">Gestiona tu información personal y configuración de cuenta</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          {/* Información básica */}
          <Card>
            <CardHeader>
              <CardTitle>Información Personal</CardTitle>
              <CardDescription>Tu información básica y datos de contacto</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-6">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage
                      src={user?.avatar || "/placeholder.svg"}
                      alt={`${user?.firstName ?? ""} ${user?.lastName ?? ""}`}
                    />
                    <AvatarFallback className="text-lg">
                      {(user?.firstName ?? "?")[0]}
                      {(user?.lastName ?? "?")[0]}
                    </AvatarFallback>
                  </Avatar>
                  <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                      >
                        <Camera className="h-4 w-4"/>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Cambiar Foto de Perfil</DialogTitle>
                        <DialogDescription>Sube una nueva foto para tu perfil</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="avatar">Seleccionar imagen</Label>
                          <Input id="avatar" type="file" accept="image/*"/>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleAvatarUpload}>Actualizar Foto</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm font-medium">Nombre completo</span>
                      </div>
                      <p className="text-lg font-semibold">
                        {user?.firstName} {user?.lastName}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm font-medium">Rol</span>
                      </div>
                      <Badge variant="default">{user?.role.name}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm font-medium">Correo electrónico</span>
                      </div>
                      <p>{user?.email}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm font-medium">Teléfono</span>
                      </div>
                      <p>{user?.phone || "—"}</p>
                    </div>
                  </div>
                </div>
              </div>
              <Separator className="my-6"/>
              <div className="flex justify-end">
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>Editar Información</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <Form {...profileForm}>
                      <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                        <DialogHeader>
                          <DialogTitle>Editar Perfil</DialogTitle>
                          <DialogDescription>Actualiza tu información personal</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="firstName">Nombre</Label>
                              <Input
                                id="firstName"
                                {...profileForm.register("firstName")}
                                className={profileForm.formState.errors.firstName ? "border-red-500" : ""}
                              />
                              {profileForm.formState.errors.firstName && (
                                <p className="text-sm text-red-500">{profileForm.formState.errors.firstName.message}</p>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lastName">Apellido</Label>
                              <Input
                                id="lastName"
                                {...profileForm.register("lastName")}
                                className={profileForm.formState.errors.lastName ? "border-red-500" : ""}
                              />
                              {profileForm.formState.errors.lastName && (
                                <p className="text-sm text-red-500">{profileForm.formState.errors.lastName.message}</p>
                              )}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email">Correo electrónico</Label>
                            <Input
                              id="email"
                              type="email"
                              {...profileForm.register("email")}
                              className={profileForm.formState.errors.email ? "border-red-500" : ""}
                            />
                            {profileForm.formState.errors.email && (
                              <p className="text-sm text-red-500">{profileForm.formState.errors.email.message}</p>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="phone">Teléfono</Label>
                              <Input id="phone" {...profileForm.register("phone")} />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="color">Color</Label>
                              <ColorSelectField control={profileForm.control} name="color" label=""
                                                onColorChange={() => {
                                                }}/>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                            {profileForm.formState.isSubmitting ? "Guardando..." : "Guardar Cambios"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          {/* Información de seguridad */}
          <Card>
            <CardHeader>
              <CardTitle>Seguridad de la Cuenta</CardTitle>
              <CardDescription>Gestiona la seguridad de tu cuenta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Contraseña</h4>
                    <p className="text-sm text-muted-foreground">Última actualización: hace 3 meses</p>
                  </div>
                  <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Key className="mr-2 h-4 w-4"/>
                        Cambiar Contraseña
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                        <DialogHeader>
                          <DialogTitle>Cambiar Contraseña</DialogTitle>
                          <DialogDescription>Ingresa tu contraseña actual y la nueva contraseña</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="currentPassword">Contraseña actual</Label>
                            <Input
                              id="currentPassword"
                              type="password"
                              {...passwordForm.register("currentPassword")}
                              className={passwordForm.formState.errors.currentPassword ? "border-red-500" : ""}
                            />
                            {passwordForm.formState.errors.currentPassword && (
                              <p className="text-sm text-red-500">
                                {passwordForm.formState.errors.currentPassword.message}
                              </p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="newPassword">Nueva contraseña</Label>
                            <Input
                              id="newPassword"
                              type="password"
                              {...passwordForm.register("newPassword")}
                              className={passwordForm.formState.errors.newPassword ? "border-red-500" : ""}
                            />
                            {passwordForm.formState.errors.newPassword && (
                              <p className="text-sm text-red-500">
                                {passwordForm.formState.errors.newPassword.message}
                              </p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirmar nueva contraseña</Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              {...passwordForm.register("confirmPassword")}
                              className={passwordForm.formState.errors.confirmPassword ? "border-red-500" : ""}
                            />
                            {passwordForm.formState.errors.confirmPassword && (
                              <p className="text-sm text-red-500">
                                {passwordForm.formState.errors.confirmPassword.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                            {passwordForm.formState.isSubmitting ? "Cambiando..." : "Cambiar Contraseña"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                {/* Información de la cuenta removida por falta de datos reales en el contexto */}
              </div>
            </CardContent>
          </Card>

          {/* Permisos */}
          <Card>
            <CardHeader>
              <CardTitle>Permisos de Usuario</CardTitle>
              <CardDescription>Los permisos asignados a tu cuenta</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {user?.additionalPermissions?.length ? (
                  user.additionalPermissions.map((permission) => (
                    <Badge key={permission} variant="secondary">
                      {permission}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No hay permisos adicionales disponibles</span>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferencias del Sistema</CardTitle>
              <CardDescription>Personaliza tu experiencia en el sistema</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Tema de la interfaz</h4>
                    <p className="text-sm text-muted-foreground">Elige entre tema claro u oscuro</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Palette className="mr-2 h-4 w-4"/>
                    Cambiar Tema
                  </Button>
                </div>
                <Separator/>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Idioma</h4>
                    <p className="text-sm text-muted-foreground">Idioma de la interfaz</p>
                  </div>
                  <Badge variant="outline">Español</Badge>
                </div>
                <Separator/>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Zona horaria</h4>
                    <p className="text-sm text-muted-foreground">Tu zona horaria local</p>
                  </div>
                  <Badge variant="outline">GMT-5 (América/Bogotá)</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
