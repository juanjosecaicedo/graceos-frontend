"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createEventCollectionSchema, CreateEventCollectionInput } from "../validations/eventCollectionValidation";
import { useCreateEventCollection, useUpdateEventCollection } from "../hooks/useEventCollections";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useTranslation } from "@/context/i18n-context";

interface EventCollectionFormProps {
  initialData?: any;
  onSuccess?: () => void;
}

export function EventCollectionForm({ initialData, onSuccess }: EventCollectionFormProps) {
  const { data: eventsData, isLoading: isLoadingEvents } = useEvents({ perPage: 100 });
  const createMutation = useCreateEventCollection();
  const updateMutation = useUpdateEventCollection(initialData?.id);
  const { t } = useTranslation();

  const form = useForm<CreateEventCollectionInput>({
    resolver: zodResolver(createEventCollectionSchema),
    defaultValues: initialData || {
      title: "",
      description: "",
      totalAmount: 0,
      allowInstallments: false,
      isActive: true,
    },
  });

  const onSubmit = async (values: CreateEventCollectionInput) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync(values);
        toast.success(t("eventCollections.form.success_update"));
      } else {
        await createMutation.mutateAsync(values);
        toast.success(t("eventCollections.form.success_create"));
      }
      onSuccess?.();
    } catch (error) {
      toast.error(t("eventCollections.form.error_save"));
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="eventId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.form.event")}</FormLabel>
              <Select
                onValueChange={(val) => field.onChange(parseInt(val))}
                defaultValue={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t("eventCollections.form.select_event")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {eventsData?.data?.map((event: any) => (
                    <SelectItem key={event.id} value={event.id.toString()}>
                      {event.title}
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
          name="title"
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
                <Textarea
                  placeholder="..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="totalAmount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("eventCollections.form.total_amount")}</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="allowInstallments"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>{t("eventCollections.form.allow_installments")}</FormLabel>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? t("eventCollections.form.submit_update") : t("eventCollections.form.submit_create")}
        </Button>
      </form>
    </Form>
  );
}
