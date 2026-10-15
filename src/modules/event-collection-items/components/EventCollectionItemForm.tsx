"use client";

import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionItemSchema,
  CreateEventCollectionItemInput,
} from "../validations";
import {
  useCreateEventCollectionItem,
  useUpdateEventCollectionItem,
} from "../hooks/useEventCollectionItems";
import { EventCollectionItemResource } from "../types";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

interface EventCollectionItemFormProps {
  event_collection_id: number;
  initialData?: EventCollectionItemResource;
  onSuccess?: () => void;
}

export function EventCollectionItemForm({
  event_collection_id,
  initialData,
  onSuccess,
}: EventCollectionItemFormProps) {
  const createMutation = useCreateEventCollectionItem();
  const updateMutation = useUpdateEventCollectionItem();

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionItemInput>({
    resolver: zodResolver(
      createEventCollectionItemSchema,
    ) as Resolver<CreateEventCollectionItemInput>,
    defaultValues: attrs
      ? {
          event_collection_id,
          name: attrs.name,
          description: attrs.description ?? "",
          price: parseFloat(attrs.price),
          stock: attrs.stock,
        }
      : {
          event_collection_id,
          name: "",
          description: "",
          price: 0,
          stock: 0,
        },
  });

  const onSubmit = async (values: CreateEventCollectionItemInput) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...values });
        toast.success("Artículo actualizado correctamente");
      } else {
        await createMutation.mutateAsync(values);
        toast.success("Artículo creado correctamente");
      }
      onSuccess?.();
    } catch {
      toast.error("Error al guardar el artículo");
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Nombre</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Ej: Camiseta de la iglesia"
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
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
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Descripción opcional..."
              rows={3}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="price"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Precio</FieldLabel>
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

        <Controller
          control={form.control}
          name="stock"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Stock</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="number"
                min={0}
                step={1}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" />}
        {initialData ? "Actualizar artículo" : "Crear artículo"}
      </Button>
    </form>
  );
}
