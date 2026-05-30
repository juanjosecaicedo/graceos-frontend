"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createEventCollectionSchema,
  CreateEventCollectionInput,
} from "../validations/eventCollectionValidation";
import { useCreateEventCollection, useUpdateEventCollection } from "../hooks/useEventCollections";
import { EventCollectionResource } from "../types";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { Resolver } from "react-hook-form";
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

export function EventCollectionForm({ initialData, onSuccess }: EventCollectionFormProps) {
  const { data: eventsData, isLoading: isLoadingEvents } = useEvents({ per_page: 100 });
  const createMutation = useCreateEventCollection();
  const updateMutation = useUpdateEventCollection();
  const { t } = useTranslation();

  const attrs = initialData?.attributes;

  const form = useForm<CreateEventCollectionInput>({
    resolver: zodResolver(createEventCollectionSchema) as Resolver<CreateEventCollectionInput>,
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
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="event_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.form.event")}</FormLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                defaultValue={field.value?.toString()}
                disabled={isLoadingEvents}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t("eventCollections.form.select_event")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {eventsData?.data?.map((event) => (
                    <SelectItem key={event.id} value={event.id.toString()}>
                      {event.attributes.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.form.title")}</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Inscripción Retiro 2024" {...field} />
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
              <FormLabel>{t("eventCollections.form.description")}</FormLabel>
              <FormControl>
                <Textarea placeholder="Descripción opcional..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="total_amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("eventCollections.form.total_amount")}</FormLabel>
                <FormControl>
                  <Input type="number" min={0} step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="allow_installments"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("eventCollections.form.allow_installments")}</FormLabel>
                <FormControl>
                  <Input type="number" min={1} step={1} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
              <FormLabel>Activo</FormLabel>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading && <Spinner data-icon="inline-start" />}
          {initialData
            ? t("eventCollections.form.submit_update")
            : t("eventCollections.form.submit_create")}
        </Button>
      </form>
    </Form>
  );
}
