"use client";

import { useState } from "react";
import { UploadIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LoadDefaultTemplatesFormData,
  LoadDefaultTemplatesSchema,
} from "@/modules/communication-templates/validations";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";

export default function LoadDefaultTemplates() {
  const { t } = useTranslation();
  const form = useForm<LoadDefaultTemplatesFormData>({
    resolver: zodResolver(LoadDefaultTemplatesSchema),
    defaultValues: {
      church_id: undefined,
      locale: "es",
    },
  });

  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onSubmit = async (data: LoadDefaultTemplatesFormData) => {
    try {
      setLoading(true);
      const response = await fetch(
        "/api/communication-templates/load-default",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(
          err?.message || "Error al cargar las plantillas por defecto",
        );
      }
      toast.success("Plantillas cargadas con éxito", { position: "top-right" });
      queryClient.invalidateQueries({
        queryKey: ["communication-templates", "lists"],
      });
      queryClient.invalidateQueries({ queryKey: ["communication-templates"] });
    } catch (e) {
      toast.error(
        e instanceof Error
          ? e.message
          : "Error al cargar las plantillas por defecto",
        { position: "top-right" },
      );
    } finally {
      setIsDialogOpen(false);
      form.reset();
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UploadIcon data-icon="inline-start" />
          {t("communication_templates.actions.load_defaults") ||
            "Cargar plantillas"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex justify-center">
            <div className="mb-4 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20">
              <UploadIcon className="size-5" />
            </div>
          </div>
          <AlertDialogTitle className="text-center font-bold">
            {t("communication_templates.actions.load_defaults") ||
              "Cargar plantillas por defecto"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-xs">
            Cargar plantillas predefinidas del sistema para la iglesia
            seleccionada.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <FieldGroup>
            <Controller
              control={form.control}
              name="church_id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("communication_templates.form.church_label") ||
                      "Seleccione una iglesia"}
                  </FieldLabel>
                  <ChruchComboboxField
                    type="openField"
                    aria-invalid={fieldState.invalid}
                    value={field.value ? Number(field.value) : undefined}
                    onChange={(val) =>
                      field.onChange(val ? Number(val) : undefined)
                    }
                    placeholder={
                      t("communication_templates.form.church_placeholder") ||
                      "Seleccione una iglesia"
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <AlertDialogFooter className="pt-2">
            <AlertDialogCancel type="button">Cancelar</AlertDialogCancel>
            <Button type="submit" disabled={loading}>
              {loading ? "Cargando..." : "Cargar plantillas"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
