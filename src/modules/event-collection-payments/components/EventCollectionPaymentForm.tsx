"use client";

import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionPaymentSchema,
  CreateEventCollectionPaymentInput,
} from "../validations";
import {
  useCreateEventCollectionPayment,
  useUpdateEventCollectionPayment,
} from "../hooks/useEventCollectionPayments";
import {
  EventCollectionPaymentResource,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../types";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { toast } from "sonner";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  card: "Tarjeta",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  completed: "Completado",
  pending: "Pendiente",
};

interface EventCollectionPaymentFormProps {
  event_collection_id: number;
  initialData?: EventCollectionPaymentResource;
  onSuccess?: () => void;
}

export function EventCollectionPaymentForm({
  event_collection_id,
  initialData,
  onSuccess,
}: EventCollectionPaymentFormProps) {
  const createMutation = useCreateEventCollectionPayment();
  const updateMutation = useUpdateEventCollectionPayment();
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({
    perPage: 200,
  });

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionPaymentInput>({
    resolver: zodResolver(
      createEventCollectionPaymentSchema,
    ) as Resolver<CreateEventCollectionPaymentInput>,
    defaultValues: attrs
      ? {
          event_collection_id,
          member_id: attrs.member_id ?? undefined,
          person_name: attrs.person_name ?? "",
          amount: parseFloat(attrs.amount),
          payment_date: attrs.payment_date,
          payment_method: attrs.payment_method,
          status: attrs.status,
          notes: attrs.notes ?? "",
        }
      : {
          event_collection_id,
          person_name: "",
          amount: 0,
          payment_date: new Date().toISOString().split("T")[0],
          payment_method: "cash",
          status: "completed",
          notes: "",
        },
  });

  const onSubmit = async (values: CreateEventCollectionPaymentInput) => {
    const payload = {
      ...values,
      person_name: values.person_name || undefined,
      notes: values.notes || undefined,
    };
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...payload });
        toast.success("Pago actualizado correctamente");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Pago registrado correctamente");
      }
      onSuccess?.();
    } catch {
      toast.error("Error al guardar el pago");
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const members = membersData?.data ?? [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

      {/* Person name (visible when no member selected) */}
      <Controller
        control={form.control}
        name="person_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Nombre de persona externa</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Ej: Juan Pérez"
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      <div className="grid grid-cols-2 gap-4">
        {/* Amount */}
        <Controller
          control={form.control}
          name="amount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Monto</FieldLabel>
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

        {/* Payment date */}
        <Controller
          control={form.control}
          name="payment_date"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Fecha de pago</FieldLabel>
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
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Payment method */}
        <Controller
          control={form.control}
          name="payment_method"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Método de pago</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {PAYMENT_METHOD_LABELS[m]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Status */}
        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Estado</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {PAYMENT_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      {/* Notes */}
      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Notas (opcional)</FieldLabel>
            <Textarea
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Observaciones sobre el pago..."
              rows={2}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" />}
        {initialData ? "Actualizar pago" : "Registrar pago"}
      </Button>
    </form>
  );
}
