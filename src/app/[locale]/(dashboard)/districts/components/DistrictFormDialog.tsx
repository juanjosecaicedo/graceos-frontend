"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DistrictResource } from "@/modules/districts/types";
import { TFunction } from "@/context/i18n-context";
import { Plus } from "lucide-react";

export interface DistrictFormData {
  name: string;
  description: string;
}

interface DistrictFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDistrict: DistrictResource | null;
  form: UseFormReturn<DistrictFormData>;
  onOpenCreate: () => void;
  onSubmit: (data: DistrictFormData) => Promise<void>;
  t: TFunction;
}

export function DistrictFormDialog({
  open,
  onOpenChange,
  selectedDistrict,
  form,
  onOpenCreate,
  onSubmit,
  t,
}: DistrictFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onOpenCreate}>
          <Plus className="mr-2 h-4 w-4" />
          {t("districts.actions.new")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedDistrict ? t("districts.form.edit_title") : t("districts.form.create_title")}</DialogTitle>
          <DialogDescription>
            {selectedDistrict ? t("districts.form.edit_description") : t("districts.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("districts.form.name")}</FieldLabel>
                <Input id={field.name} placeholder={t("districts.form.name_placeholder")} aria-invalid={fieldState.invalid} {...field} />
                <FieldDescription>{t("districts.form.name_hint")}</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("districts.form.description")}</FieldLabel>
                <Textarea id={field.name} placeholder={t("districts.form.description_placeholder")} aria-invalid={fieldState.invalid} {...field} />
                <FieldDescription>{t("districts.form.description_hint")}</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <DialogFooter>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("districts.form.saving") : selectedDistrict ? t("districts.form.update") : t("districts.form.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
