"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { PhoneInput } from "@/components/ui/phone-input";
import { Spinner } from "@/components/ui/spinner";
import {
  EyeIcon,
  EyeOffIcon,
  ChevronsUpDown,
  Check,
  X,
  KeyRound,
} from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { useAuth } from "@/context/auth-context";
import {
  userSchema,
  userCreateSchema,
  UserFormData,
} from "@/modules/users/validations";
import type { Role } from "@/modules/users/types";

interface UserFormProps {
  defaultValues?: Partial<UserFormData>;
  onSubmit: (data: UserFormData) => Promise<void>;
  isSubmitting?: boolean;
  mode: "create" | "edit";
  roles: Role[];
  onChangePassword?: () => void;
}

export function UserForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  mode,
  roles,
  onChangePassword,
}: UserFormProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);

  const schema = mode === "create" ? userCreateSchema : userSchema;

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
    },
  });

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
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  const selectedRoles: string[] =
    useWatch({ control: form.control, name: "roles" }) ?? [];

  const toggleRole = (roleName: string) => {
    const current = form.getValues("roles") ?? [];
    const updated = current.includes(roleName)
      ? current.filter((r) => r !== roleName)
      : [...current, roleName];
    form.setValue("roles", updated, { shouldValidate: true });
  };

  const handleSubmit = form.handleSubmit(async (data) => {
    await onSubmit(data);
  });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FieldGroup className="flex flex-col gap-5">
        {/* Nombre */}
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("users.form.first_name")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("users.form.first_name_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Email + Teléfono */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("users.form.email")}</FieldLabel>
                <Input
                  id={field.name}
                  type="email"
                  aria-invalid={fieldState.invalid}
                  placeholder={t("users.form.email_placeholder")}
                  {...field}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="phone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("users.form.phone")}</FieldLabel>
                <PhoneInput
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  defaultCountry="CO"
                  placeholder="+57 300 123 4567"
                  value={field.value || ""}
                  onChange={(val) =>
                    field.onChange(val || "")
                  }
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        {/* Roles multiselect */}
        <Controller
          control={form.control}
          name="roles"
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="roles-trigger">{t("users.form.role")}</FieldLabel>
              <Popover open={rolesOpen} onOpenChange={setRolesOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="roles-trigger"
                    variant="outline"
                    role="combobox"
                    type="button"
                    aria-invalid={fieldState.invalid}
                    className={cn(
                      "w-full justify-between font-normal min-h-10 h-auto py-2",
                      fieldState.invalid ? "border-destructive" : "",
                      selectedRoles.length === 0 && "text-muted-foreground",
                    )}
                  >
                    {selectedRoles.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {selectedRoles.map((r) => (
                          <Badge
                            key={r}
                            variant="secondary"
                            className="text-xs font-mono"
                          >
                            {r}
                            <span
                              role="button"
                              className="ml-1 cursor-pointer hover:text-destructive transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleRole(r);
                              }}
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
                          const name = role.attributes.name;
                          const selected = selectedRoles.includes(name);
                          return (
                            <CommandItem
                              key={role.id}
                              value={name}
                              onSelect={() => toggleRole(name)}
                            >
                              <Check
                                className={cn(
                                  "mr-2 size-4 text-emerald-600",
                                  selected ? "opacity-100" : "opacity-0",
                                )}
                              />
                              {name}
                            </CommandItem>
                          );
                        })}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Password (solo create) */}
        {mode === "create" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("users.form.password")}</FieldLabel>
                  <div className="relative">
                    <Input
                      id={field.name}
                      autoComplete="new-password"
                      type={isPasswordVisible ? "text" : "password"}
                      placeholder={t("users.form.password")}
                      aria-invalid={fieldState.invalid}
                      className="pe-9"
                      {...field}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      onClick={() => setIsPasswordVisible((p) => !p)}
                      className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
                    >
                      {isPasswordVisible ? (
                        <EyeOffIcon className="size-4" />
                      ) : (
                        <EyeIcon className="size-4" />
                      )}
                    </Button>
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="password_confirmation"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Confirmar contraseña
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id={field.name}
                      autoComplete="new-password"
                      type={isConfirmVisible ? "text" : "password"}
                      placeholder="Confirmar contraseña"
                      aria-invalid={fieldState.invalid}
                      className="pe-9"
                      {...field}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      onClick={() => setIsConfirmVisible((p) => !p)}
                      className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
                    >
                      {isConfirmVisible ? (
                        <EyeOffIcon className="size-4" />
                      ) : (
                        <EyeIcon className="size-4" />
                      )}
                    </Button>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        )}

        {/* Color */}
        <ColorSelectField
          control={form.control}
          name="color"
          label={t("users.form.color")}
          onColorChange={() => {}}
        />

        {/* Notas */}
        <Controller
          control={form.control}
          name="notes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("users.form.notes")}</FieldLabel>
              <Textarea
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("users.form.notes_placeholder")}
                rows={3}
                {...field}
                value={field.value ?? ""}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Solicitar cambio de contraseña (solo create) */}
        {mode === "create" && (
          <Controller
            control={form.control}
            name="request_new_password"
            render={({ field, fieldState }) => (
              <Field
                orientation="horizontal"
                data-invalid={fieldState.invalid}
                className="hover:bg-accent/50 flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all"
              >
                <Checkbox
                  id={field.name}
                  className="mt-0.5"
                  checked={!!field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  aria-invalid={fieldState.invalid}
                />
                <FieldContent className="grid gap-1 font-normal">
                  <FieldLabel htmlFor={field.name} className="text-xs font-semibold cursor-pointer">
                    {t("users.form.request_new_password")}
                  </FieldLabel>
                  <FieldDescription className="text-muted-foreground text-xs">
                    {t("users.form.request_new_password_desc")}
                  </FieldDescription>
                </FieldContent>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}

        {/* Usuario global (solo system users) */}
        {user?.is_system && (
          <Controller
            control={form.control}
            name="is_system"
            render={({ field, fieldState }) => (
              <Field
                orientation="horizontal"
                data-invalid={fieldState.invalid}
                className="hover:bg-accent/50 flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all"
              >
                <Checkbox
                  id={field.name}
                  className="mt-0.5"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                <FieldContent className="grid gap-1 font-normal">
                  <FieldLabel htmlFor={field.name} className="text-xs font-semibold cursor-pointer">
                    {t("users.form.global_user")}
                  </FieldLabel>
                  <FieldDescription className="text-muted-foreground text-xs">
                    {t("users.form.global_user_desc")}
                  </FieldDescription>
                </FieldContent>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}
      </FieldGroup>

      {/* Acciones */}
      <div className="flex justify-end items-center gap-2 pt-2 border-t border-border/40">
        {mode === "edit" && onChangePassword && (
          <Button variant="outline" type="button" onClick={onChangePassword}>
            <KeyRound data-icon="inline-start" />
            {t("users.actions.change_password")}
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSubmitting ?? form.formState.isSubmitting}
        >
          {(isSubmitting ?? form.formState.isSubmitting) ? (
            <>
              <Spinner data-icon="inline-start" />
              {t("users.form.saving")}
            </>
          ) : mode === "edit" ? (
            t("users.form.update_button")
          ) : (
            t("users.form.create_button")
          )}
        </Button>
      </div>
    </form>
  );
}
