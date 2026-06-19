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
import { UseFormReturn } from "react-hook-form";
import { DonationFormData } from "@/modules/donations/validations";
import { DonationResource } from "@/modules/donations/types/donations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import DateField from "@/components/forms/DateField";
import PriceField from "@/components/forms/PriceField";
import { Input } from "@/components/ui/input";
import MemberComboboxField from "@/components/Member";

interface DonationFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<DonationFormData>;
  onSubmit: (data: DonationFormData) => Promise<void>;
  selectedDonation: DonationResource | null;
  onReset: () => void;
  campaigns: CampaignResource[];
  churchId?: number;
}

export function DonationFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedDonation,
  onReset,
  campaigns,
  churchId,
}: DonationFormDialogProps) {
  const campaignComboboxId = useId();
  const [campaignOpen, setCampaignOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Donativo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedDonation ? "Editar Donativo" : "Crear Nuevo Donativo"}
          </DialogTitle>
          <DialogDescription>
            {selectedDonation
              ? "Actualiza los datos del donativo."
              : "Ingresa los datos del nuevo donativo."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="campaignId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Campaña</FormLabel>
                    <Popover open={campaignOpen} onOpenChange={setCampaignOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={campaignOpen}
                            aria-controls={campaignComboboxId}
                            className={cn("w-full justify-between", !field.value && "text-muted-foreground")}
                          >
                            {field.value
                              ? campaigns.find((c) => Number(c.id) === field.value)?.attributes.name
                              : "Seleccionar Campaña"}
                            <ChevronsUpDown className="opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent id={campaignComboboxId} className="w-[220px] p-0">
                        <Command>
                          <CommandInput placeholder="Buscar campaña..." className="h-9" />
                          <CommandList>
                            <CommandEmpty>No se encontraron campañas.</CommandEmpty>
                            <CommandGroup>
                              {campaigns.map((campaign) => (
                                <CommandItem
                                  value={campaign.attributes.name}
                                  key={campaign.id}
                                  onSelect={() => {
                                    form.setValue("campaignId", Number(campaign.id));
                                    setCampaignOpen(false);
                                  }}
                                >
                                  {campaign.attributes.name}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      Number(campaign.id) === field.value ? "opacity-100" : "opacity-0"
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

              <DateField form={form} name="date" label="Fecha" placeholder="Seleccionar fecha" />
            </div>

            <div className="mt-3 border border-gray-200 rounded-md p-3 space-y-3">
              <FormField
                control={form.control}
                name="donor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Donante</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre del donante" {...field} value={field.value ?? ""} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="memberId"
                render={({ field }) => (
                  <>
                    <FormItem>
                      <FormLabel>Miembro</FormLabel>
                      <FormControl>
                        <MemberComboboxField
                          type='formField'
                          field={field}
                          placeholder="Seleccionar Miembro"
                          emptyMessage="No se encontraron miembros."
                          filterChurchId={churchId}
                        />
                      </FormControl>
                    </FormItem>
                  </>
                )}
              />

              <p className="text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                Ingrese el nombre del donante o seleccione un miembro del sistema.
              </p>
            </div>

            <div className="mt-3">
              <PriceField form={form} name="amount" label="Monto" placeholder="0.00" />
            </div>

            <div className="mt-3">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de donación</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="anonymous">Anónimo</SelectItem>
                        <SelectItem value="identified">Identificado</SelectItem>
                        <SelectItem value="member">Miembro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="mt-3">
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nota</FormLabel>
                    <FormControl>
                      <Textarea {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="mt-5">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="ml-2">
                {form.formState.isSubmitting
                  ? "Guardando..."
                  : selectedDonation
                    ? "Actualizar Donativo"
                    : "Crear Donativo"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
