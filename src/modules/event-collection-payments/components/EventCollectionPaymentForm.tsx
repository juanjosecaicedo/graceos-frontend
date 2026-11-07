"use client";

import { useId, useMemo } from "react";
import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getCreateEventCollectionPaymentSchema,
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
  PaymentMethod,
  PaymentStatus,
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
import { useTranslation } from "@/context/i18n-context";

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
  const { t } = useTranslation();
  const formId = useId();
  const createMutation = useCreateEventCollectionPayment();
  const updateMutation = useUpdateEventCollectionPayment();
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({
    perPage: 200,
  });

  const attrs = initialData?.attributes;
  const schema = useMemo(() => getCreateEventCollectionPaymentSchema(t), [t]);

  const getMethodLabel = (method: PaymentMethod) => {
    switch (method) {
      case "cash":
        return t("eventCollections.payments.method_cash");
      case "transfer":
        return t("eventCollections.payments.method_transfer");
      case "card":
        return t("eventCollections.payments.method_card");
      case "check":
        return t("eventCollections.payments.method_check");
      case "other":
        return t("eventCollections.payments.method_other");
    }
  };

  const getStatusLabel = (status: PaymentStatus) => {
    switch (status) {
      case "completed":
        return t("eventCollections.payments.status_completed");
      case "pending":
        return t("eventCollections.payments.status_pending");
      case "cancelled":
        return t("eventCollections.payments.status_cancelled");
    }
  };

  const form = useForm<CreateEventCollectionPaymentInput>({
    resolver: zodResolver(
      schema,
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
        toast.success(t("eventCollections.payments.success_update"), {
          position: "top-right",
        });
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(t("eventCollections.payments.success_create"), {
          position: "top-right",
        });
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.payments.error_save"), {
        position: "top-right",
      });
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
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>
                {t("eventCollections.payments.member")}
              </FieldLabel>
              <Select
                onValueChange={(val) =>
                  field.onChange(val === "none" ? undefined : parseInt(val))
                }
                value={field.value?.toString() ?? "none"}
                disabled={isLoadingMembers}
              >
                <SelectTrigger
                  id={inputId}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? errorId : undefined}
                >
                  <SelectValue
                    placeholder={t("eventCollections.payments.select_member")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {t("eventCollections.payments.none_member")}
                  </SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.attributes.first_name} {m.attributes.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && (
                <FieldError id={errorId} errors={[fieldState.error]} />
              )}
            </Field>
          );
        }}
      />

      {/* Person name (visible when no member selected) */}
      <Controller
        control={form.control}
        name="person_name"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>
                {t("eventCollections.payments.person_name")}
              </FieldLabel>
              <Input
                id={inputId}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? errorId : undefined}
                placeholder={t(
                  "eventCollections.payments.person_name_placeholder",
                )}
                {...field}
              />
              {fieldState.invalid && (
                <FieldError id={errorId} errors={[fieldState.error]} />
              )}
            </Field>
          );
        }}
      />

      <Separator />

      <div className="grid grid-cols-2 gap-4">
        {/* Amount */}
        <Controller
          control={form.control}
          name="amount"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>
                  {t("eventCollections.payments.amount")}
                </FieldLabel>
                <Input
                  id={inputId}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? errorId : undefined}
                  type="number"
                  min={0}
                  step="0.01"
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError id={errorId} errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        {/* Payment date */}
        <Controller
          control={form.control}
          name="payment_date"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>
                  {t("eventCollections.payments.payment_date")}
                </FieldLabel>
                <Input
                  id={inputId}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? errorId : undefined}
                  type="date"
                  {...field}
                />
                {fieldState.invalid && (
                  <FieldError id={errorId} errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Payment method */}
        <Controller
          control={form.control}
          name="payment_method"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>
                  {t("eventCollections.payments.payment_method")}
                </FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    id={inputId}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={fieldState.invalid ? errorId : undefined}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {getMethodLabel(m)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError id={errorId} errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        {/* Status */}
        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>
                  {t("eventCollections.payments.status")}
                </FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger
                    id={inputId}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={fieldState.invalid ? errorId : undefined}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {getStatusLabel(s)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError id={errorId} errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />
      </div>

      {/* Notes */}
      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>
                {t("eventCollections.payments.notes")}
              </FieldLabel>
              <Textarea
                id={inputId}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? errorId : undefined}
                placeholder={t("eventCollections.payments.notes_placeholder")}
                rows={2}
                {...field}
              />
              {fieldState.invalid && (
                <FieldError id={errorId} errors={[fieldState.error]} />
              )}
            </Field>
          );
        }}
      />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" aria-hidden="true" />}
        {initialData
          ? t("eventCollections.payments.submit_update")
          : t("eventCollections.payments.submit_create")}
      </Button>
    </form>
  );
}
