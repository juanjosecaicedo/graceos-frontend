"use client";

import { useState } from "react";
import { Controller, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ChevronsUpDown, Check, X } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import type { UserFormData } from "@/modules/users/validations";
import type { Role } from "@/modules/users/types";

interface Props {
  control: Control<UserFormData>;
  roles: Role[];
  selectedRoles: string[];
  toggleRole: (roleName: string) => void;
}

export function UserRolesField({ control, roles, selectedRoles, toggleRole }: Props) {
  const { t } = useTranslation();
  const [rolesOpen, setRolesOpen] = useState(false);

  return (
    <Controller
      control={control}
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
                  fieldState.invalid && "border-destructive",
                  selectedRoles.length === 0 && "text-muted-foreground",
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
                          onClick={(e) => { e.stopPropagation(); toggleRole(r); }}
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
                <CommandInput placeholder={t("users.form.search_role") || "Buscar rol..."} />
                <CommandList>
                  <CommandEmpty>{t("users.form.no_roles_found") || "No se encontraron roles."}</CommandEmpty>
                  <CommandGroup>
                    {roles.map((role) => {
                      const name = role.attributes.name;
                      const selected = selectedRoles.includes(name);
                      return (
                        <CommandItem key={role.id} value={name} onSelect={() => toggleRole(name)}>
                          <Check className={cn("mr-2 size-4 text-emerald-600", selected ? "opacity-100" : "opacity-0")} />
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
  );
}

