'use client'

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { useId, useState } from "react";
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { IncomeFormData } from "@/modules/incomes/validations";
import { IncomeResource } from "@/modules/incomes/types/incomes";
import DateField from "@/components/forms/DateField";
import ChurchField from "@/components/forms/ChurchField";
import PriceField from "@/components/forms/PriceField";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import Link from "next/link";
import MemberComboboxField from "@/components/Member";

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
  incomeCategories
}: IncomeFormDialogProps) {
  const comboboxId = useId()
  const [categoryOpen, setCategoryOpen] = useState(false)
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
          <DialogTitle>{selectedIncome ? "Editar Ingreso" : "Crear Nuevo Ingreso"}</DialogTitle>
          <DialogDescription>
            {selectedIncome
              ? "Actualiza los datos del ingreso."
              : "Ingresa los datos del nuevo ingreso"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mt-2">
              <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
            </div>
            <div className="">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Ingreso</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingreso" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Categoria</FormLabel>
                    <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={categoryOpen}
                            aria-controls={comboboxId}
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value
                              ? incomeCategories.find(
                                (category) => category.id === field.value
                              )?.name
                              : "Seleccionar Categoría"}
                            <ChevronsUpDown className="opacity-50" />
                          </Button>
                        </FormControl>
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
                              <Link href="/finances/income-categories">Crear categorias</Link>
                            </CommandEmpty>
                            <CommandGroup>
                              {incomeCategories.map((category) => (
                                <CommandItem
                                  value={category.name}
                                  key={category.id}
                                  onSelect={() => {
                                    form.setValue("categoryId", category.id)
                                  }}
                                >
                                  {category.name}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      category.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DateField form={form} name="date" label="Fecha" placeholder="Selecione una fecha" />
            </div>

            <div className="mt-3 border border-1 border-gray-200 rounded-md p-2">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="donor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Donante</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre del donante" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="mt-2">
                  <FormField
                    control={form.control}
                    name="memberId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Miembro</FormLabel>
                        <FormControl>
                          <MemberComboboxField
                            field={field}
                            type="formField"
                            placeholder="Seleccionar Miembro"
                            filterChurchId={form.watch("churchId")}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              {form.formState.errors.donor && (
                <p className="mt-2 text-sm text-red-600">{form.formState.errors.donor.message}</p>
              )}
              <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                Ingrese el nombre del donante o seleccione un miembro del sistema o ingresa un nuevo miembro.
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
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
        </Form>
      </DialogContent>
    </Dialog>
  );
}
