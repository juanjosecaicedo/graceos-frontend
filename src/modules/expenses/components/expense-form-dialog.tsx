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
import { ExpenseFormData } from "@/modules/expenses/validations";
import { ExpenseResource } from "@/modules/expenses/types/expenses";
import DateField from "@/components/forms/DateField";
import ChurchField from "@/components/forms/ChurchField";
import PriceField from "@/components/forms/PriceField";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import Link from "next/link";

interface ExpenseFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  selectedExpense: ExpenseResource | null;
  onReset: () => void;
  expenseCategories: { id: number; name: string }[];
}

export function ExpenseFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedExpense,
  onReset,
  expenseCategories
}: ExpenseFormDialogProps) {
  const comboboxId = useId()
  const [categoryOpen, setCategoryOpen] = useState(false)
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Gasto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedExpense ? "Editar Gasto" : "Crear Nuevo Gasto"}</DialogTitle>
          <DialogDescription>
            {selectedExpense
              ? "Actualiza los datos del gasto."
              : "Ingresa los datos del nuevo gasto."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="">
              <div className="mt-2">
                <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
              </div>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Gasto</FormLabel>
                    <FormControl>
                      <Input placeholder="Gasto" {...field} />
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
                              ? expenseCategories.find(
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
                            </CommandEmpty>
                            <CommandGroup>
                              {expenseCategories.map((category) => (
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
                    {expenseCategories.length === 0 && (
                      <Link className="text-sm underline" href="/finances/expense-categories">
                        Crear categoria
                      </Link>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DateField form={form} name="date" label="Fecha" placeholder="Selecione una fecha" />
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
                  : selectedExpense
                    ? "Actualizar Gasto"
                    : "Crear Gasto"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
