"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, UseFormReturn } from "react-hook-form";
import { CampaignFormData } from "@/modules/donations/validations";
import {
  CampaignResource,
  DonationCategoryResource,
} from "@/modules/donations/types/campaigns";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import ChruchComboboxField from "@/components/church-field";
import Link from "next/link";

interface CampaignFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<CampaignFormData>;
  onSubmit: (data: CampaignFormData) => Promise<void>;
  selectedCampaign: CampaignResource | null;
  onReset: () => void;
  categories: DonationCategoryResource[];
}

export function CampaignFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedCampaign,
  onReset,
  categories,
}: CampaignFormDialogProps) {
  const comboboxId = useId();
  const [categoryOpen, setCategoryOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Campaña
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCampaign
              ? `Editar: ${selectedCampaign.attributes.name}`
              : "Crear Nueva Campaña"}
          </DialogTitle>
          <DialogDescription>
            {selectedCampaign
              ? "Actualiza los datos de la campaña."
              : "Configura una nueva campaña de donaciones para la iglesia."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="py-4">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Nombre de la Campaña
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Ej: Construcción del nuevo templo"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Descripción</FieldLabel>
                  <Textarea
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Describe el propósito y objetivos de la campaña..."
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <PriceField
                form={form}
                name="goal"
                label="Meta ($)"
                placeholder="50000.00"
              />

              <Controller
                control={form.control}
                name="categoryId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col"
                  >
                    <FieldLabel htmlFor={field.name}>Categoría</FieldLabel>
                    <Popover
                      open={categoryOpen}
                      onOpenChange={setCategoryOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          variant="outline"
                          role="combobox"
                          aria-expanded={categoryOpen}
                          aria-controls={comboboxId}
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value
                            ? categories.find(
                                (c) => Number(c.id) === field.value,
                              )?.attributes.name
                            : "Seleccionar Categoría"}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        id={comboboxId}
                        className="w-[220px] p-0"
                      >
                        <Command>
                          <CommandInput
                            placeholder="Buscar categoría..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>
                              No se encontraron categorías.
                            </CommandEmpty>
                            <CommandGroup>
                              {categories.map((category) => (
                                <CommandItem
                                  value={category.attributes.name}
                                  key={category.id}
                                  onSelect={() => {
                                    form.setValue(
                                      "categoryId",
                                      Number(category.id),
                                      { shouldValidate: true, shouldDirty: true },
                                    );
                                    setCategoryOpen(false);
                                  }}
                                >
                                  <ColorDot
                                    color={category.attributes.color}
                                    className="mr-2"
                                  />
                                  {category.attributes.name}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      Number(category.id) === field.value
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    {categories.length === 0 && (
                      <Link
                        className="text-sm underline mt-1"
                        href="/finances/donation-categories"
                      >
                        Crear categoría
                      </Link>
                    )}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DateField
                form={form}
                name="startDate"
                label="Fecha de Inicio"
                placeholder="Fecha de inicio"
              />
              <DateField
                form={form}
                name="endDate"
                label="Fecha de Fin"
                placeholder="Fecha de fin"
              />
            </div>

            <Controller
              control={form.control}
              name="churchId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Iglesia</FieldLabel>
                  <ChruchComboboxField
                    type="openField"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    value={field.value ? Number(field.value) : undefined}
                    onChange={(val) =>
                      field.onChange(val ? Number(val) : undefined)
                    }
                    placeholder="Seleccionar iglesia"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="ml-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? "Guardando..."
                : selectedCampaign
                  ? "Actualizar Campaña"
                  : "Crear Campaña"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
