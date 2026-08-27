"use client"

import { useEffect, useState } from "react"
import { useForm, useWatch, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Form } from "@/components/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import { PhoneInput } from "@/components/ui/phone-input"
import { Spinner } from "@/components/ui/spinner"
import { EyeIcon, EyeOffIcon, ChevronsUpDown, Check, X, KeyRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { useAuth } from "@/context/auth-context"
import { userSchema, userCreateSchema, UserFormData } from "@/modules/users/validations"
import type { Role } from "@/modules/users/types"

interface UserFormProps {
  defaultValues?: Partial<UserFormData>
  onSubmit: (data: UserFormData) => Promise<void>
  isSubmitting?: boolean
  mode: 'create' | 'edit'
  roles: Role[]
  onChangePassword?: () => void
}

export function UserForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  mode,
  roles,
  onChangePassword,
}: UserFormProps) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmVisible, setIsConfirmVisible] = useState(false)
  const [rolesOpen, setRolesOpen] = useState(false)

  const schema = mode === 'create' ? userCreateSchema : userSchema

  const form = useForm<UserFormData>({
    resolver: zodResolver(schema) as Resolver<UserFormData>,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      roles: [],
      color: "#3B82F6",
      notes: "",
      is_system: false,
      request_new_password: false,
      ...defaultValues,
    }
  })

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        name: "",
        email: "",
        phone: "",
        roles: [],
        color: "#3B82F6",
        notes: "",
        is_system: false,
        request_new_password: false,
        ...defaultValues,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues])

  const selectedRoles: string[] = useWatch({ control: form.control, name: "roles" }) ?? []
  const watchedIsSystem = useWatch({ control: form.control, name: "is_system" })

  const toggleRole = (roleName: string) => {
    const current = form.getValues("roles") ?? []
    const updated = current.includes(roleName)
      ? current.filter((r) => r !== roleName)
      : [...current, roleName]
    form.setValue("roles", updated, { shouldValidate: true })
  }

  const handleSubmit = form.handleSubmit(async (data) => {
    await onSubmit(data)
  })

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Nombre */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t("users.form.first_name")}</Label>
          <Input
            id="name"
            placeholder={t("users.form.first_name_placeholder")}
            {...form.register("name")}
            className={form.formState.errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
          />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive font-medium">{form.formState.errors.name.message}</p>
          )}
        </div>

        {/* Email + Teléfono */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{t("users.form.email")}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t("users.form.email_placeholder")}
              {...form.register("email")}
              className={form.formState.errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {form.formState.errors.email && (
              <p className="text-xs text-destructive font-medium">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">{t("users.form.phone")}</Label>
            <PhoneInput
              defaultCountry="CO"
              placeholder="+57 300 123 4567"
              value={form.watch("phone") || ""}
              onChange={(val) => form.setValue("phone", val || "", { shouldValidate: true })}
            />
            {form.formState.errors.phone && (
              <p className="text-xs text-destructive font-medium">{form.formState.errors.phone.message}</p>
            )}
          </div>
        </div>

        {/* Roles multiselect */}
        <div className="flex flex-col gap-2">
          <Label>{t("users.form.role")}</Label>
          <Popover open={rolesOpen} onOpenChange={setRolesOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                type="button"
                className={cn(
                  "w-full justify-between font-normal min-h-10 h-auto py-2",
                  form.formState.errors.roles ? "border-destructive" : "",
                  selectedRoles.length === 0 && "text-muted-foreground"
                )}
              >
                {selectedRoles.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {selectedRoles.map((r) => (
                      <Badge key={r} variant="secondary" className="text-xs font-mono">
                        {r}
                        <span
                          role="button"
                          className="ml-1 cursor-pointer hover:text-destructive transition-colors"
                          onClick={(e) => { e.stopPropagation(); toggleRole(r) }}
                        >
                          <X className="size-3" />
                        </span>
                      </Badge>
                    ))}
                  </div>
                ) : (
                  t("users.form.select_role")
                )}
                <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
              <Command>
                <CommandInput placeholder="Buscar rol..." />
                <CommandList>
                  <CommandEmpty>No se encontraron roles.</CommandEmpty>
                  <CommandGroup>
                    {roles.map((role) => {
                      const name = role.attributes.name
                      const selected = selectedRoles.includes(name)
                      return (
                        <CommandItem
                          key={role.id}
                          value={name}
                          onSelect={() => toggleRole(name)}
                        >
                          <Check className={cn("mr-2 size-4 text-emerald-600", selected ? "opacity-100" : "opacity-0")} />
                          {name}
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {form.formState.errors.roles && (
            <p className="text-xs text-destructive font-medium">{form.formState.errors.roles.message}</p>
          )}
        </div>

        {/* Password (solo create) */}
        {mode === 'create' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">{t("users.form.password")}</Label>
              <div className="relative">
                <Input
                  autoComplete="new-password"
                  id="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  placeholder={t("users.form.password")}
                  className={cn("pe-9", form.formState.errors.password ? "border-destructive" : "")}
                  {...form.register("password")}
                />
                <Button variant="ghost" size="icon" type="button"
                  onClick={() => setIsPasswordVisible((p) => !p)}
                  className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
                >
                  {isPasswordVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </Button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-destructive font-medium">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password_confirmation">Confirmar contraseña</Label>
              <div className="relative">
                <Input
                  autoComplete="new-password"
                  id="password_confirmation"
                  type={isConfirmVisible ? 'text' : 'password'}
                  placeholder="Confirmar contraseña"
                  className={cn("pe-9", form.formState.errors.password_confirmation ? "border-destructive" : "")}
                  {...form.register("password_confirmation")}
                />
                <Button variant="ghost" size="icon" type="button"
                  onClick={() => setIsConfirmVisible((p) => !p)}
                  className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
                >
                  {isConfirmVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </Button>
              </div>
              {form.formState.errors.password_confirmation && (
                <p className="text-xs text-destructive font-medium">{form.formState.errors.password_confirmation?.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Color */}
        <div className="flex flex-col gap-2">
          <ColorSelectField control={form.control} name="color" label={t("users.form.color")} onColorChange={() => {}} />
        </div>

        {/* Notas */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="notes">{t("users.form.notes")}</Label>
          <Textarea
            id="notes"
            placeholder={t("users.form.notes_placeholder")}
            rows={3}
            {...form.register("notes")}
          />
        </div>

        {/* Usuario global (solo system users) */}
        {user?.is_system && (
          <Label className="hover:bg-accent/50 flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all">
            <Checkbox
              id="is_system"
              className="mt-0.5"
              checked={watchedIsSystem}
              onCheckedChange={(checked: boolean) => form.setValue("is_system", checked)}
            />
            <div className="grid gap-1 font-normal">
              <p className="text-xs font-semibold">{t("users.form.global_user")}</p>
              <p className="text-muted-foreground text-xs">{t("users.form.global_user_desc")}</p>
            </div>
          </Label>
        )}

        {/* Acciones */}
        <div className="flex justify-end items-center gap-2 pt-2 border-t border-border/40">
          {mode === 'edit' && onChangePassword && (
            <Button variant="outline" type="button" onClick={onChangePassword}>
              <KeyRound data-icon="inline-start" />
              {t("users.actions.change_password")}
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting ?? form.formState.isSubmitting}>
            {(isSubmitting ?? form.formState.isSubmitting) ? (
              <>
                <Spinner data-icon="inline-start" />
                {t("users.form.saving")}
              </>
            ) : mode === 'edit' ? (
              t("users.form.update_button")
            ) : (
              t("users.form.create_button")
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
