"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { RoleResource } from "../types";
import type { RoleFormValues } from "../types/role-form";

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRole: RoleResource | null;
  form: UseFormReturn<RoleFormValues>;
  onSubmit: (values: RoleFormValues) => void;
}

export function RoleFormDialog({
  open,
  onOpenChange,
  selectedRole,
  form,
  onSubmit,
}: RoleDialogProps) {
  const { t } = useTranslation();
  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {selectedRole ? t("roles.dialog.edit_title") : t("roles.dialog.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedRole ? t("roles.dialog.edit_desc") : t("roles.dialog.create_desc")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Controller
            control={form.control}
            name="name"
            rules={{ required: t("roles.dialog.name_required") }}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("roles.dialog.name_label")}</FieldLabel>
                <Input id={field.name} placeholder={t("roles.dialog.name_placeholder")} aria-invalid={fieldState.invalid} {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="guard_name"
            rules={{ required: t("roles.dialog.guard_required") }}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("roles.dialog.guard_label")}</FieldLabel>
                <Input id={field.name} placeholder="web" aria-invalid={fieldState.invalid} {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("roles.dialog.cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner data-icon="inline-start" />
                  {t("roles.dialog.saving")}
                </>
              ) : selectedRole ? (
                t("roles.dialog.save_edit")
              ) : (
                t("roles.dialog.save_create")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

