"use client";

import { useEffect } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { KeyRound } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useAuth } from "@/context/auth-context";
import { userSchema, userCreateSchema, type UserFormData } from "@/modules/users/validations";
import type { Role } from "@/modules/users/types";
import { UserBasicFields } from "./form/user-basic-fields";
import { UserRolesField } from "./form/user-roles-field";
import { UserCreatePasswordFields } from "./form/user-create-password-fields";
import { UserExtraFields } from "./form/user-extra-fields";

interface UserFormProps {
  defaultValues?: Partial<UserFormData>;
  onSubmit: (data: UserFormData) => Promise<void>;
  isSubmitting?: boolean;
  mode: "create" | "edit";
  roles: Role[];
  onChangePassword?: () => void;
}

export function UserForm({ defaultValues, onSubmit, isSubmitting, mode, roles, onChangePassword }: UserFormProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const schema = mode === "create" ? userCreateSchema : userSchema;

  const form = useForm<UserFormData>({
    resolver: zodResolver(schema) as Resolver<UserFormData>,
    defaultValues: {
      name: "", email: "", phone: "", roles: [], color: "#3B82F6", notes: "",
      is_system: false, request_new_password: false, ...defaultValues,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        name: "", email: "", phone: "", roles: [], color: "#3B82F6", notes: "",
        is_system: false, request_new_password: false, ...defaultValues,
      });
    }
  }, [defaultValues, form]);

  const selectedRoles: string[] = useWatch({ control: form.control, name: "roles" }) ?? [];

  const toggleRole = (roleName: string) => {
    const current = form.getValues("roles") ?? [];
    const updated = current.includes(roleName) ? current.filter((r) => r !== roleName) : [...current, roleName];
    form.setValue("roles", updated, { shouldValidate: true });
  };

  const isPending = isSubmitting ?? form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <FieldGroup className="flex flex-col gap-5">
        <UserBasicFields control={form.control} />
        <UserRolesField control={form.control} roles={roles} selectedRoles={selectedRoles} toggleRole={toggleRole} />
        {mode === "create" && <UserCreatePasswordFields control={form.control} />}
        <UserExtraFields control={form.control} mode={mode} isSystemUser={user?.is_system} />
      </FieldGroup>

      <div className="flex justify-end items-center gap-2 pt-2 border-t border-border/40">
        {mode === "edit" && onChangePassword && (
          <Button variant="outline" type="button" onClick={onChangePassword}>
            <KeyRound data-icon="inline-start" />
            {t("users.actions.change_password")}
          </Button>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending ? (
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
