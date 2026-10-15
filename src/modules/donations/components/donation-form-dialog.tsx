"use client";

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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Controller, UseFormReturn } from "react-hook-form";
import { DonationFormData } from "@/modules/donations/validations";
import { DonationResource } from "@/modules/donations/types/donations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import { Input } from "@/components/ui/input";
import MemberComboboxField from "@/components/member-field";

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
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="py-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="campaignId"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="flex flex-col"
                  >
                    <FieldLabel htmlFor={field.name}>Campaña</FieldLabel>
                    <Popover open={campaignOpen} onOpenChange={setCampaignOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          variant="outline"
                          role="combobox"
                          aria-expanded={campaignOpen}
                          aria-controls={campaignComboboxId}
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value
                            ? campaigns.find(
                                (c) => Number(c.id) === field.value,
                              )?.attributes.name
                            : "Seleccionar Campaña"}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        id={campaignComboboxId}
                        className="w-[220px] p-0"
                      >
                        <Command>
                          <CommandInput
                            placeholder="Buscar campaña..."
                            className="h-9"
                          />
                          <CommandList>
                            <CommandEmpty>
                              No se encontraron campañas.
                            </CommandEmpty>
                            <CommandGroup>
                              {campaigns.map((campaign) => (
                                <CommandItem
                                  value={campaign.attributes.name}
                                  key={campaign.id}
                                  onSelect={() => {
                                    form.setValue(
                                      "campaignId",
                                      Number(campaign.id),
                                      { shouldValidate: true, shouldDirty: true },
                                    );
                                    setCampaignOpen(false);
                                  }}
                                >
                                  {campaign.attributes.name}
                                  <Check
                                    className={cn(
                                      "ml-auto",
                                      Number(campaign.id) === field.value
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
                placeholder="Seleccionar fecha"
              />
            </div>

            <div className="border border-border/80 rounded-lg p-3 space-y-3 bg-muted/10">
              <Controller
                control={form.control}
                name="donor"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Donante</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Nombre del donante"
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="memberId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Miembro</FieldLabel>
                    <MemberComboboxField
                      type="openField"
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      value={field.value ? Number(field.value) : undefined}
                      onChange={(val) =>
                        field.onChange(val ? Number(val) : undefined)
                      }
                      placeholder="Seleccionar Miembro"
                      emptyMessage="No se encontraron miembros."
                      filterChurchId={churchId}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <p className="text-xs bg-amber-500/10 text-amber-900 dark:text-amber-300 rounded-md p-2 border border-amber-500/20">
                Ingrese el nombre del donante o seleccione un miembro del
                sistema.
              </p>
            </div>

            <PriceField
              form={form}
              name="amount"
              label="Monto"
              placeholder="0.00"
            />

            <Controller
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Tipo de donación
                  </FieldLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? ""}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="w-full"
                    >
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="anonymous">Anónimo</SelectItem>
                      <SelectItem value="identified">Identificado</SelectItem>
                      <SelectItem value="member">Miembro</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="note"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nota</FieldLabel>
                  <Textarea
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="mt-2">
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
                : selectedDonation
                  ? "Actualizar Donativo"
                  : "Crear Donativo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
