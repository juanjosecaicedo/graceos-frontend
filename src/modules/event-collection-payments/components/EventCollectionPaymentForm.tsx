"use client";

import { useForm, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionPaymentSchema,
  CreateEventCollectionPaymentInput,
} from "../validations";
import {
  useCreateEventCollectionPayment,
  useUpdateEventCollectionPayment,
} from "../hooks/useEventCollectionPayments";
import { EventCollectionPaymentResource, PAYMENT_METHODS, PAYMENT_STATUSES } from "../types";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({ per_page: 200 } as any);

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionPaymentInput>({
    resolver: zodResolver(createEventCollectionPaymentSchema) as Resolver<CreateEventCollectionPaymentInput>,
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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Member selector */}
        <FormField
          control={form.control}
          name="member_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Miembro (opcional)</FormLabel>
              <Select
                onValueChange={(val) =>
                  field.onChange(val === "none" ? undefined : parseInt(val))
                }
                value={field.value?.toString() ?? "none"}
                disabled={isLoadingMembers}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un miembro..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">— Ninguno —</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.attributes.first_name} {m.attributes.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Person name (visible when no member selected) */}
        <FormField
          control={form.control}
          name="person_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre de persona externa</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Juan Pérez" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />

        <div className="grid grid-cols-2 gap-4">
          {/* Amount */}
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monto</FormLabel>
                <FormControl>
                  <Input type="number" min={0} step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Payment date */}
          <FormField
            control={form.control}
            name="payment_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha de pago</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Payment method */}
          <FormField
            control={form.control}
            name="payment_method"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Método de pago</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {PAYMENT_METHOD_LABELS[m]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Status */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {PAYMENT_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas (opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Observaciones sobre el pago..." rows={2} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading && <Spinner data-icon="inline-start" />}
          {initialData ? "Actualizar pago" : "Registrar pago"}
        </Button>
      </form>
    </Form>
  );
}
