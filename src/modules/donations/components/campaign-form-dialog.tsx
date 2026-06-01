'use client'

import { useId, useState } from "react";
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
import { Plus, Check, ChevronsUpDown } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { CampaignFormData } from "@/modules/donations/validations";
import { CampaignResource, DonationCategoryResource } from "@/modules/donations/types/campaigns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import DateField from "@/components/forms/DateField";
import PriceField from "@/components/forms/PriceField";
import ChurchField from "@/components/forms/ChurchField";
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
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la Campaña</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Construcción del nuevo templo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe el propósito y objetivos de la campaña..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <PriceField form={form} name="goal" label="Meta ($)" placeholder="50000.00" />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Categoría</FormLabel>
                      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={categoryOpen}
                              aria-controls={comboboxId}
                              className={cn("w-full justify-between", !field.value && "text-muted-foreground")}
                            >
                              {field.value
                                ? categories.find((c) => Number(c.id) === field.value)?.attributes.name
                                : "Seleccionar Categoría"}
                              <ChevronsUpDown className="opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent id={comboboxId} className="w-[220px] p-0">
                          <Command>
                            <CommandInput placeholder="Buscar categoría..." className="h-9" />
                            <CommandList>
                              <CommandEmpty>No se encontraron categorías.</CommandEmpty>
                              <CommandGroup>
                                {categories.map((category) => (
                                  <CommandItem
                                    value={category.attributes.name}
                                    key={category.id}
                                    onSelect={() => {
                                      form.setValue("categoryId", Number(category.id));
                                      setCategoryOpen(false);
                                    }}
                                  >
                                    <span
                                      className="w-3 h-3 rounded-full mr-2 shrink-0"
                                      style={{ backgroundColor: category.attributes.color }}
                                    />
                                    {category.attributes.name}
                                    <Check
                                      className={cn(
                                        "ml-auto",
                                        Number(category.id) === field.value ? "opacity-100" : "opacity-0"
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
                        <Link className="text-sm underline" href="/finances/donation-categories">
                          Crear categoría
                        </Link>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <DateField form={form} name="startDate" label="Fecha de Inicio" placeholder="Fecha de inicio" />
                <DateField form={form} name="endDate" label="Fecha de Fin" placeholder="Fecha de fin" />
              </div>

              <ChurchField form={form} name="churchId" label="Iglesia" />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Guardando..."
                  : selectedCampaign
                    ? "Actualizar Campaña"
                    : "Crear Campaña"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
