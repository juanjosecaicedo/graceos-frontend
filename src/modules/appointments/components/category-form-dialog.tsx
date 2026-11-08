"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { AppointmentCategoryResource, CreateCategoryData } from "@/modules/appointments/types";
import { useTranslation } from "@/context/i18n-context";
import { createCategorySchema, CategoryFormValues } from "@/modules/appointments/validations";
import { CategoryFormFields } from "./category-form-fields";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selected: AppointmentCategoryResource | null;
  onSubmit: (data: CreateCategoryData) => Promise<void>;
  onReset: () => void;
  isPending: boolean;
}

export function CategoryFormDialog({ open, onOpenChange, selected, onSubmit, onReset, isPending }: Props) {
  const { t } = useTranslation();
  const schema = useMemo(() => createCategorySchema(t), [t]);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", color: "#3b82f6", is_active: true },
  });

  useEffect(() => {
    if (open) {
      form.reset(
        selected
          ? {
            name: selected.attributes.name,
            description: selected.attributes.description ?? "",
            color: selected.attributes.color,
            is_active: selected.attributes.is_active,
          }
          : { name: "", description: "", color: "#3b82f6", is_active: true },
      );
    }
  }, [selected, open, form]);

  const handleClose = () => { onOpenChange(false); onReset(); };

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({ ...values, description: values.description?.trim() || undefined });
    handleClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {selected ? t("appointments.categories.form.edit_title") : t("appointments.categories.form.create_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <CategoryFormFields form={form} t={t} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
              {t("appointments.categories.form.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {selected ? t("appointments.categories.form.update_button") : t("appointments.categories.form.create_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
