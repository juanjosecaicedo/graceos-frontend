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
import { useId, useState } from "react";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { IncomeFormData } from "@/modules/incomes/validations";
import { IncomeResource } from "@/modules/incomes/types/incomes";
import DateField from "@/components/form/date-field";
import ChruchComboboxField from "@/components/church-field";
import PriceField from "@/components/form/price-field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "cn";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import Link from "next/link";
import MemberComboboxField from "@/components/member-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface IncomeFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<IncomeFormData>;
  onSubmit: (data: IncomeFormData) => Promise<void>;
  selectedIncome: IncomeResource | null;
  onReset: () => void;
  incomeCategories: { id: number; name: string }[];
}

export function IncomeFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedIncome,
  onReset,
  incomeCategories,
}: IncomeFormDialogProps) {
  const comboboxId = useId();
  const [categoryOpen, setCategoryOpen] = useState(false);
  const watchedChurchId = useWatch({
    control: form.control,
    name: "churchId",
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Ingreso
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedIncome ? "Editar Ingreso" : "Crear Nuevo Ingreso"}
          </DialogTitle>
          <DialogDescription>
            {selectedIncome
              ? "Actualiza los datos del ingreso."
              : "Ingresa los datos del nuevo ingreso"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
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
                    placeholder="Seleccionar Iglesia"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Nombre del Ingreso
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Ingreso"
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex flex-col"
                >
                  <FieldLabel htmlFor={field.name}>Categoria</FieldLabel>
                  <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        id={field.name}
                        variant="outline"
                        role="combobox"
                        aria-expanded={categoryOpen}
                        aria-controls={comboboxId}
                        aria-invalid={fieldState.invalid}
                        className={cn(
                          "w-full justify-between",
                          !field.value && "text-muted-foreground",
                        )}
                      >
                        {field.value
                          ? incomeCategories.find(
                              (category) => category.id === field.value,
                            )?.name
                          : "Seleccionar Categoría"}
                        <ChevronsUpDown className="opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent id={comboboxId} className="w-[220px] p-0">
                      <Command>
                        <CommandInput
                          placeholder="Buscar categoria..."
                          className="h-9"
                        />
                        <CommandList>
                          <CommandEmpty>
                            No se encontraron categorías.
                            <Link href="/finances/income-categories">
                              Crear categorias
                            </Link>
                          </CommandEmpty>
                          <CommandGroup>
                            {incomeCategories.map((category) => (
                              <CommandItem
                                value={category.name}
                                key={category.id}
                                onSelect={() => {
                                  field.onChange(category.id);
                                  setCategoryOpen(false);
                                }}
                              >
                                {category.name}
                                <Check
                                  className={cn(
                                    "ml-auto",
                                    category.id === field.value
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <DateField
              form={form}
              name="date"
              label="Fecha"
              placeholder="Selecione una fecha"
            />
          </div>

          <div className="mt-3 border border-gray-200 rounded-md p-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="donor"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Donante</FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Nombre del donante"
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="mt-2">
                <Controller
                  control={form.control}
                  name="memberId"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Miembro</FieldLabel>
                      <MemberComboboxField
                        field={field}
                        type="formField"
                        placeholder="Seleccionar Miembro"
                        filterChurchId={watchedChurchId}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
            {form.formState.errors.donor && (
              <p className="mt-2 text-sm text-red-600">
                {form.formState.errors.donor.message}
              </p>
            )}
            <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
              Ingrese el nombre del donante o seleccione un miembro del sistema
              o ingresa un nuevo miembro.
            </div>
          </div>

          <div className="mt-2">
            <PriceField
              form={form}
              name="amount"
              label="Monto"
              placeholder="0.00"
            />
          </div>

          <DialogFooter className="mt-5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="ml-2">
              {form.formState.isSubmitting
                ? "Guardando..."
                : selectedIncome
                  ? "Actualizar Ingreso"
                  : "Crear Ingreso"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
