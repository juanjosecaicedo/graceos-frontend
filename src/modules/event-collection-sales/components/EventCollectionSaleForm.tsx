"use client";

import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionSaleSchema,
  CreateEventCollectionSaleInput,
} from "../validations";
import {
  useCreateEventCollectionSale,
  useUpdateEventCollectionSale,
} from "../hooks/useEventCollectionSales";
import { EventCollectionSaleResource } from "../types";
import { useEventCollectionItems } from "@/modules/event-collection-items/hooks/useEventCollectionItems";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

interface EventCollectionSaleFormProps {
  event_collection_id: number;
  initialData?: EventCollectionSaleResource;
  onSuccess?: () => void;
}

export function EventCollectionSaleForm({
  event_collection_id,
  initialData,
  onSuccess,
}: EventCollectionSaleFormProps) {
  const createMutation = useCreateEventCollectionSale();
  const updateMutation = useUpdateEventCollectionSale();

  const { data: itemsData, isLoading: isLoadingItems } =
    useEventCollectionItems({
      event_collection_id,
    });
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({
    perPage: 200,
  });

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionSaleInput>({
    resolver: zodResolver(
      createEventCollectionSaleSchema,
    ) as Resolver<CreateEventCollectionSaleInput>,
    defaultValues: attrs
      ? {
          event_collection_item_id: attrs.event_collection_item_id,
          member_id: attrs.member_id ?? undefined,
          person_name: attrs.person_name ?? "",
          quantity: attrs.quantity,
          total_price: parseFloat(attrs.total_price),
          sale_date: attrs.sale_date,
        }
      : {
          event_collection_item_id: 0,
          person_name: "",
          quantity: 1,
          total_price: 0,
          sale_date: new Date().toISOString().split("T")[0],
        },
  });

  const onSubmit = async (values: CreateEventCollectionSaleInput) => {
    const payload = {
      ...values,
      person_name: values.person_name || undefined,
    };
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...payload });
        toast.success("Venta actualizada correctamente");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Venta registrada correctamente");
      }
      onSuccess?.();
    } catch {
      toast.error("Error al guardar la venta");
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const items = itemsData?.data ?? [];
  const members = membersData?.data ?? [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Item selector */}
      <Controller
        control={form.control}
        name="event_collection_item_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Artículo</FieldLabel>
            <Select
              onValueChange={(val) => field.onChange(parseInt(val))}
              value={field.value > 0 ? field.value.toString() : ""}
              disabled={isLoadingItems}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                <SelectValue placeholder="Selecciona un artículo..." />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id.toString()}>
                    {item.attributes.name}{" "}
                    <span className="text-muted-foreground">
                      — {formatPrice(parseFloat(item.attributes.price))}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      {/* Member selector */}
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Miembro (opcional)</FieldLabel>
            <Select
              onValueChange={(val) =>
                field.onChange(val === "none" ? undefined : parseInt(val))
              }
              value={field.value?.toString() ?? "none"}
              disabled={isLoadingMembers}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                <SelectValue placeholder="Selecciona un miembro..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Ninguno —</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()}>
                    {m.attributes.first_name} {m.attributes.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {/* Person name (for external buyers) */}
      <Controller
        control={form.control}
        name="person_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              Nombre de persona externa
            </FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Ej: Jane Smith"
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      <div className="grid grid-cols-2 gap-4">
        {/* Quantity */}
        <Controller
          control={form.control}
          name="quantity"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Cantidad</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="number"
                min={1}
                step={1}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Total price */}
        <Controller
          control={form.control}
          name="total_price"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Precio total</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="number"
                min={0}
                step="0.01"
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      {/* Sale date */}
      <Controller
        control={form.control}
        name="sale_date"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Fecha de venta</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              type="date"
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" />}
        {initialData ? "Actualizar venta" : "Registrar venta"}
      </Button>
    </form>
  );
}
