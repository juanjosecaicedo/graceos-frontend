"use client";

import { useForm, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionSchema,
  CreateEventCollectionInput,
} from "../validations/eventCollectionValidation";
import {
  useCreateEventCollection,
  useUpdateEventCollection,
} from "../hooks/useEventCollections";
import { EventCollectionResource } from "../types";
import { useEvents } from "@/modules/events/hooks/useEvents";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

interface EventCollectionFormProps {
  initialData?: EventCollectionResource;
  onSuccess?: () => void;
}

export function EventCollectionForm({
  initialData,
  onSuccess,
}: EventCollectionFormProps) {
  const { data: eventsData, isLoading: isLoadingEvents } = useEvents({
    per_page: 100,
  });
  const createMutation = useCreateEventCollection();
  const updateMutation = useUpdateEventCollection();
  const { t } = useTranslation();

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionInput>({
    resolver: zodResolver(
      createEventCollectionSchema,
    ) as Resolver<CreateEventCollectionInput>,
    defaultValues: attrs
      ? {
          event_id: attrs.event_id,
          name: attrs.name,
          description: attrs.description ?? "",
          total_amount: parseFloat(attrs.total_amount),
          allow_installments: attrs.allow_installments,
          is_active: attrs.is_active,
        }
      : {
          name: "",
          description: "",
          total_amount: 0,
          allow_installments: 1,
          is_active: true,
        },
  });

  const onSubmit = async (values: CreateEventCollectionInput) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...values });
        toast.success(t("eventCollections.form.success_update"));
      } else {
        await createMutation.mutateAsync(values);
        toast.success(t("eventCollections.form.success_create"));
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.form.error_save"));
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <Controller
        control={form.control}
        name="event_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("eventCollections.form.event")}
            </FieldLabel>
            <Select
              onValueChange={(val) => field.onChange(parseInt(val))}
              value={field.value?.toString() ?? ""}
              disabled={isLoadingEvents}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                <SelectValue
                  placeholder={t("eventCollections.form.select_event")}
                />
              </SelectTrigger>
              <SelectContent>
                {eventsData?.data?.map((event) => (
                  <SelectItem key={event.id} value={event.id.toString()}>
                    {event.attributes.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("eventCollections.form.title")}
            </FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Ej: Inscripción Retiro 2024"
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
            <FieldLabel htmlFor={field.name}>
              {t("eventCollections.form.description")}
            </FieldLabel>
            <Textarea
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder="Descripción opcional..."
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="total_amount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("eventCollections.form.total_amount")}
              </FieldLabel>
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
          name="allow_installments"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("eventCollections.form.allow_installments")}
              </FieldLabel>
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
      </div>

      <Controller
        control={form.control}
        name="is_active"
        render={({ field, fieldState }) => (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="flex flex-row items-center justify-between rounded-lg border p-3"
          >
            <FieldContent>
              <FieldLabel htmlFor={field.name}>Activo</FieldLabel>
            </FieldContent>
            <Switch
              id={field.name}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" />}
        {initialData
          ? t("eventCollections.form.submit_update")
          : t("eventCollections.form.submit_create")}
      </Button>
    </form>
  );
}
