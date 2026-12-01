"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ServiceFormData } from "@/modules/services/validations";
import { ServiceResource } from "@/modules/services/types";
import { useTranslation } from "@/context/i18n-context";
import { ServiceFormFields } from "./service-form-fields";

interface ServiceFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<ServiceFormData>;
  onSubmit: (data: ServiceFormData) => Promise<void>;
  selected: ServiceResource | null;
  onReset: () => void;
}

export function ServiceFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selected,
  onReset,
}: ServiceFormDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          {t("services.form.new_service")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selected ? t("services.form.edit_service") : t("services.form.create_service")}
          </DialogTitle>
          <DialogDescription>
            {selected
              ? t("services.form.edit_description")
              : t("services.form.create_description")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <ServiceFormFields form={form} t={t} />
          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              className="ml-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? t("services.form.saving")
                : selected
                  ? t("services.form.update_button")
                  : t("services.form.create_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
