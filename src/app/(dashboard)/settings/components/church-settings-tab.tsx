"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Church } from "lucide-react"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Separator } from "@/components/ui/separator"
import { Base64File, FileDropzone } from "@/components/forms/FileDropzone"
import { FolderSelector } from "@/modules/storage-manager/components/folder-selector"
import { ChurchSettingsFormData } from "../schemas"
import { ColorPicker } from "./color-picker"

// Hoisted to module level — rerender-no-inline-components / rendering-hoist-jsx
const TIMEZONES = [
  { value: "UTC", label: "UTC (GMT+0)" },
  { value: "America/Bogota", label: "Colombia (GMT-5)" },
  { value: "America/Mexico_City", label: "México (GMT-6)" },
  { value: "America/Lima", label: "Perú (GMT-5)" },
  { value: "America/Buenos_Aires", label: "Argentina (GMT-3)" },
  { value: "America/Santiago", label: "Chile (GMT-3)" },
  { value: "America/Caracas", label: "Venezuela (GMT-4)" },
  { value: "America/Panama", label: "Panamá (GMT-5)" },
  { value: "America/Costa_Rica", label: "Costa Rica (GMT-6)" },
  { value: "America/Guatemala", label: "Guatemala (GMT-6)" },
  { value: "America/Tegucigalpa", label: "Honduras (GMT-6)" },
  { value: "America/Managua", label: "Nicaragua (GMT-6)" },
  { value: "America/El_Salvador", label: "El Salvador (GMT-6)" },
  { value: "America/New_York", label: "Nueva York (GMT-5)" },
  { value: "America/Chicago", label: "Chicago (GMT-6)" },
  { value: "America/Denver", label: "Denver (GMT-7)" },
  { value: "America/Los_Angeles", label: "Los Ángeles (GMT-8)" },
  { value: "Europe/Madrid", label: "Madrid (GMT+1)" },
  { value: "Europe/London", label: "Londres (GMT+0)" },
  { value: "Europe/Paris", label: "París (GMT+1)" },
  { value: "Europe/Rome", label: "Roma (GMT+1)" },
  { value: "Europe/Berlin", label: "Berlín (GMT+1)" },
  { value: "Asia/Tokyo", label: "Tokio (GMT+9)" },
  { value: "Asia/Seoul", label: "Seúl (GMT+9)" },
  { value: "Asia/Dubai", label: "Dubái (GMT+4)" },
  { value: "Asia/Manila", label: "Manila (GMT+8)" },
]

interface ChurchSettingsTabProps {
  form: UseFormReturn<ChurchSettingsFormData>
  onSubmit: (data: ChurchSettingsFormData) => Promise<void>
}

export function ChurchSettingsTab({ form, onSubmit }: ChurchSettingsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Church className="h-5 w-5" />
          <span>Información de la Iglesia</span>
        </CardTitle>
        <CardDescription>Configura la información básica de tu iglesia</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="app_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la Iglesia</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre de la iglesia" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="app_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email de Contacto</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="correo@iglesia.org" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="app_address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Dirección completa de la iglesia..." rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="app_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="Número de teléfono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="app_website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sitio Web</FormLabel>
                    <FormControl>
                      <Input placeholder="https://www.iglesia.org" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="system_timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zona Horaria</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-[300px]">
                        {TIMEZONES.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="system_language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Idioma</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <FileDropzone
                  label="Selecione un logo"
                  accept="image/png,image/jpeg"
                  maxSizeMB={100}
                  value={form.getValues('app_logo')}
                  onFileSelect={(file: Base64File | null) => {
                    form.setValue('app_logo', file ? file.base64 : '')
                  }}
                />
              </div>
              <div className="col-span-2">
                <FileDropzone
                  label="Selecione un banner"
                  accept="image/png,image/jpeg"
                  maxSizeMB={100}
                  value={form.getValues('app_banner')}
                  onFileSelect={(file: Base64File | null) => {
                    form.setValue('app_banner', file ? file.base64 : '')
                  }}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="media_gallery_folder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Carpetas de medios *</FormLabel>
                  <FormControl>
                    <FolderSelector
                      value={field.value ? field.value.toString() : ''}
                      onValueChange={(value) => field.onChange(parseInt(value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              control={form.control}
              name="app_primary_color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color primario de la aplicación</FormLabel>
                  <p className="text-sm text-muted-foreground mb-3">
                    Este color se aplica en botones, enlaces y elementos de acción del sistema
                  </p>
                  <FormControl>
                    <ColorPicker
                      value={field.value ?? '#32832d'}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Guardando..." : "Guardar Configuración"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
