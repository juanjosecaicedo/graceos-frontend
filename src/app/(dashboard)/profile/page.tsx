"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { User, Mail, Phone, MapPin, Calendar, Shield, Camera, Key, Bell, Palette } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  profileSchema,
  changePasswordSchema,
  type ProfileFormData,
  type ChangePasswordFormData,
} from "@/lib/validations"

// Datos mock del usuario
const mockUser = {
  id: "1",
  firstName: "Pastor",
  lastName: "Juan",
  email: "pastor@iglesia.com",
  phone: "+1 234 567 8900",
  address: "Calle Principal 123, Ciudad",
  bio: "Pastor principal de la iglesia con más de 15 años de experiencia en el ministerio. Apasionado por la enseñanza de la Palabra y el cuidado pastoral.",
  ministry: "Pastor Principal",
  joinDate: "2008-03-15",
  role: "Pastor",
  avatar: "/placeholder.svg?height=120&width=120",
  lastLogin: "2024-01-20 14:30",
  accountCreated: "2008-03-15",
  permissions: ["dashboard", "finances", "members", "events", "settings", "roles"],
}

export default function ProfilePage() {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false)
  const { toast } = useToast()

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
      email: mockUser.email,
      phone: mockUser.phone,
      address: mockUser.address,
      bio: mockUser.bio,
      ministry: mockUser.ministry,
      joinDate: mockUser.joinDate,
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

  const onProfileSubmit = (data: ProfileFormData) => {
    console.log("Profile data:", data)
    toast({
      title: "Perfil actualizado",
      description: "Tu información personal ha sido actualizada exitosamente.",
    })
    setIsEditDialogOpen(false)
  }

  const onPasswordSubmit = (data: ChangePasswordFormData) => {
    console.log("Password data:", data)
    toast({
      title: "Contraseña actualizada",
      description: "Tu contraseña ha sido cambiada exitosamente.",
    })
    setIsPasswordDialogOpen(false)
    passwordForm.reset()
  }

  const handleAvatarUpload = () => {
    toast({
      title: "Foto actualizada",
      description: "Tu foto de perfil ha sido actualizada exitosamente.",
    })
    setIsAvatarDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mi Perfil</h1>
          <p className="text-muted-foreground">Gestiona tu información personal y configuración de cuenta</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="security">Seguridad</TabsTrigger>
          <TabsTrigger value="notifications">Notificaciones</TabsTrigger>
          <TabsTrigger value="preferences">Preferencias</TabsTrigger>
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
                      src={mockUser.avatar || "/placeholder.svg"}
                      alt={`${mockUser.firstName} ${mockUser.lastName}`}
                    />
                    <AvatarFallback className="text-lg">
                      {mockUser.firstName[0]}
                      {mockUser.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                      >
                        <Camera className="h-4 w-4" />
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
                          <Input id="avatar" type="file" accept="image/*" />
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
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Nombre completo</span>
                      </div>
                      <p className="text-lg font-semibold">
                        {mockUser.firstName} {mockUser.lastName}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Rol</span>
                      </div>
                      <Badge variant="default">{mockUser.role}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Correo electrónico</span>
                      </div>
                      <p>{mockUser.email}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Teléfono</span>
                      </div>
                      <p>{mockUser.phone}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Dirección</span>
                      </div>
                      <p>{mockUser.address}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Miembro desde</span>
                      </div>
                      <p>{mockUser.joinDate}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Biografía</span>
                    <p className="text-sm text-muted-foreground">{mockUser.bio}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Ministerio</span>
                    <Badge variant="outline">{mockUser.ministry}</Badge>
                  </div>
                </div>
              </div>
              <Separator className="my-6" />
              <div className="flex justify-end">
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>Editar Información</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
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
                            <Label htmlFor="ministry">Ministerio</Label>
                            <Input id="ministry" {...profileForm.register("ministry")} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address">Dirección</Label>
                          <Input id="address" {...profileForm.register("address")} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="bio">Biografía</Label>
                          <Textarea id="bio" {...profileForm.register("bio")} rows={3} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                          {profileForm.formState.isSubmitting ? "Guardando..." : "Guardar Cambios"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* Estadísticas de actividad */}
          <Card>
            <CardHeader>
              <CardTitle>Actividad en el Sistema</CardTitle>
              <CardDescription>Tu participación y estadísticas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">15</div>
                  <div className="text-sm text-muted-foreground">Años de servicio</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">248</div>
                  <div className="text-sm text-muted-foreground">Eventos organizados</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">1,250</div>
                  <div className="text-sm text-muted-foreground">Horas de ministerio</div>
                </div>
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
                        <Key className="mr-2 h-4 w-4" />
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
                <Separator />
                <div className="space-y-2">
                  <h4 className="font-medium">Información de la cuenta</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Último acceso:</span>
                      <p>{mockUser.lastLogin}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Cuenta creada:</span>
                      <p>{mockUser.accountCreated}</p>
                    </div>
                  </div>
                </div>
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
                {mockUser.permissions.map((permission) => (
                  <Badge key={permission} variant="secondary">
                    {permission}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Notificaciones</CardTitle>
              <CardDescription>Personaliza cómo y cuándo recibir notificaciones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Notificaciones por email</h4>
                    <p className="text-sm text-muted-foreground">Recibir notificaciones importantes por correo</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Bell className="mr-2 h-4 w-4" />
                    Configurar
                  </Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Notificaciones push</h4>
                    <p className="text-sm text-muted-foreground">Notificaciones en tiempo real en el navegador</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Bell className="mr-2 h-4 w-4" />
                    Configurar
                  </Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Resumen semanal</h4>
                    <p className="text-sm text-muted-foreground">Recibir un resumen de actividades cada semana</p>
                  </div>
                  <Button variant="outline" size="sm">
                    <Bell className="mr-2 h-4 w-4" />
                    Configurar
                  </Button>
                </div>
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
                    <Palette className="mr-2 h-4 w-4" />
                    Cambiar Tema
                  </Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Idioma</h4>
                    <p className="text-sm text-muted-foreground">Idioma de la interfaz</p>
                  </div>
                  <Badge variant="outline">Español</Badge>
                </div>
                <Separator />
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
