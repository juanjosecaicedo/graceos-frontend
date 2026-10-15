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
import { CopyPlusIcon, Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IncomeMultipleFormData,
  incomeMultipleSchema,
} from "@/modules/incomes/validations";
import { Input } from "@/components/ui/input";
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
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "cn";
import { useId, useMemo, useState } from "react";
import DateField from "@/components/form/date-field";
import ChruchComboboxField from "@/components/church-field";
import PriceField from "@/components/form/price-field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations";
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries";
import MemberComboboxField from "@/components/member-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

export default function FormMultiple() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const comboboxId = useId();
  const { createMultiple } = useIncomesMutations();

  const { data: categoriesData, isLoading: categoriesLoading } =
    useIncomeCategories({ perPage: 100 }, { enabled: isDialogOpen });
  const incomeCategories = useMemo(
    () =>
      (categoriesData?.data ?? []).map((c) => ({
        id: Number(c.id),
        name: c.attributes.name,
      })),
    [categoriesData],
  );

  const form = useForm<IncomeMultipleFormData>({
    resolver: zodResolver(incomeMultipleSchema),
    defaultValues: {
      name: "",
      churchId: undefined,
      categoryId: undefined,
      incomes: [
        { donor: "", memberId: undefined, amount: 0, date: new Date() },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "incomes",
  });

  const watchedChurchId = useWatch({ control: form.control, name: "churchId" });

  const onSubmit = async (data: IncomeMultipleFormData) => {
    try {
      await createMultiple.mutateAsync(data);
      form.reset();
      setIsDialogOpen(false);
    } catch {
      // error toast handled in mutation
    }
  };

  return (
    <div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <CopyPlusIcon className="mr-2 h-4 w-4" />
            Crear múltiples ingresos
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crear múltiples ingresos</DialogTitle>
            <DialogDescription>
              Registra múltiples ingresos de una sola vez con la misma categoría
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      Nombre del Grupo
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Ej: Diezmos Domingo 20/11"
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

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
                name="categoryId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col justify-between"
                  >
                    <FieldLabel htmlFor={field.name}>Categoría</FieldLabel>
                    <Popover
                      open={categoryOpen}
                      onOpenChange={setCategoryOpen}
                    >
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
                          disabled={categoriesLoading}
                        >
                          {field.value
                            ? incomeCategories.find((c) => c.id === field.value)
                                ?.name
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
                            placeholder="Buscar categoria..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>
                              No se encontraron categorías.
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
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Ingresos</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      donor: "",
                      memberId: undefined,
                      amount: 0,
                      date: new Date(),
                    })
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Ingreso
                </Button>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Donante / Miembro</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((itemField, index) => (
                      <TableRow key={itemField.id}>
                        <TableCell>
                          <div>
                            <div className="flex gap-2 items-center">
                              <Controller
                                control={form.control}
                                name={`incomes.${index}.donor`}
                                render={({ field, fieldState }) => (
                                  <Input
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Nombre del donante"
                                    {...field}
                                  />
                                )}
                              />
                              <span className="text-xs text-muted-foreground font-[cursive]">
                                O
                              </span>
                              <Controller
                                control={form.control}
                                name={`incomes.${index}.memberId`}
                                render={({ field }) => (
                                  <MemberComboboxField
                                    field={field}
                                    type="formField"
                                    placeholder="Seleccionar Miembro"
                                    filterChurchId={watchedChurchId}
                                    className="space-y-0"
                                  />
                                )}
                              />
                            </div>
                            {form.formState.errors.incomes?.[index]?.donor && (
                              <p className="text-sm text-red-600 mt-1">
                                {
                                  form.formState.errors.incomes[index]?.donor
                                    ?.message
                                }
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <PriceField
                            form={form}
                            name={`incomes.${index}.amount`}
                            label=""
                            placeholder="0.00"
                          />
                        </TableCell>
                        <TableCell>
                          <DateField
                            form={form}
                            name={`incomes.${index}.date`}
                            label=""
                            placeholder="Seleccione fecha"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                            disabled={fields.length === 1}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                  Ingrese el nombre del donante o seleccione un miembro del
                  sistema.
                </div>
              </div>
            </div>

            <DialogFooter className="flex items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  form.reset();
                }}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={
                  createMultiple.isPending || form.formState.isSubmitting
                }
              >
                {createMultiple.isPending || form.formState.isSubmitting
                  ? "Guardando..."
                  : "Guardar Ingresos"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
