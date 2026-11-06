"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  getEventSchema,
  type EventFormData,
} from "@/modules/events/validations";
import {
  EventAttributes,
  EventLocationType,
  EventTargetAudience,
} from "@/modules/events/types";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import { useTranslation } from "@/context/i18n-context";
import { filesApi } from "@/modules/storage-manager/api/files";
import type { FileResource } from "@/modules/storage-manager/types/files";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import ChruchComboboxField from "@/components/church-field";
import DateTimeField from "@/components/form/date-time-field";
import PriceField from "@/components/form/price-field";
import { CurrencySelectField } from "@/components/forms/CurrencySelectField";
import { NotificationRecipientsField } from "@/components/form/notification-recipients-field";
import { FilePickerField, type PickedFile } from "@/components/file-picker";
import {
  RichTextEditor,
  type RichTextEditorRef,
} from "@/components/rich-editor/rich-text-editor";
import { Users, DollarSign, Globe, Video, MapPin } from "lucide-react";

interface EventFormProps {
  mode: "create" | "edit";
  initial_data?: EventAttributes;
  id?: string;
  defaultStartDate?: string;
  defaultEndDate?: string;
  defaultChurchId?: number;
  defaultStatus?: EventFormData["status"];
  onSuccess?: () => void;
  onCancel?: () => void;
}

const toSqlDateTime = (value?: string | null) => {
  if (!value) return null;
  const withSpace = value.replace("T", " ");
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace;
};

export function EventForm({
  mode,
  initial_data,
  id,
  defaultStartDate,
  defaultEndDate,
  defaultChurchId,
  defaultStatus = "active",
  onSuccess,
  onCancel,
}: EventFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { createEvent, updateEvent } = useEventsMutations();

  const { data: initialFileData } = useQuery({
    queryKey: ["files", "detail", initial_data?.file_id],
    queryFn: () =>
      filesApi.get(initial_data!.file_id!) as Promise<{ data: FileResource }>,
    enabled: !!initial_data?.file_id,
  });

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [hydratedFileId, setHydratedFileId] = useState<number | undefined>(
    undefined,
  );

  const initialFileResource = initialFileData?.data;
  if (
    initialFileResource &&
    Number(initialFileResource.id) !== hydratedFileId
  ) {
    setHydratedFileId(Number(initialFileResource.id));
    setSelectedFile({
      id: Number(initialFileResource.id),
      name: initialFileResource.attributes.name,
      original_name: initialFileResource.attributes.original_name,
      file_type: initialFileResource.attributes.file_type,
      file_extension: initialFileResource.attributes.file_extension,
      size: initialFileResource.attributes.size,
      url: initialFileResource.attributes.url,
    });
  }

  const editorRef = useRef<RichTextEditorRef | null>(null);

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.description) {
      methods.injectHTML(initial_data.description);
    }
  };

  const getDefaultDates = () => {
    if (mode === "create") {
      const start = defaultStartDate ?? searchParams.get("start_date") ?? "";
      const end = defaultEndDate ?? searchParams.get("end_date") ?? "";
      return { start_date: start, end_date: end };
    }
    return {
      start_date: initial_data?.start_date ?? "",
      end_date: initial_data?.end_date ?? "",
    };
  };

  const { start_date: defaultStart, end_date: defaultEnd } = getDefaultDates();
  const validationSchema = getEventSchema(t);

  const form = useForm<EventFormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      title: initial_data?.title ?? "",
      description: initial_data?.description ?? "",
      start_date: defaultStart,
      end_date: defaultEnd,
      location: initial_data?.location ?? "",
      status:
        (initial_data?.status as EventFormData["status"]) ??
        defaultStatus ??
        "active",
      category:
        (initial_data?.category as EventFormData["category"]) ?? "culto",
      expected_attendees: initial_data?.expected_attendees ?? 0,
      church_id: initial_data?.church_id ?? defaultChurchId ?? undefined,
      file_id: initial_data?.file_id ?? undefined,
      notification_recipients: initial_data?.notification_recipients ?? {
        mode: "all",
      },
      target_audience: initial_data?.target_audience ?? "general",
      location_type: initial_data?.location_type ?? "in_person",
      meeting_link: initial_data?.meeting_link ?? "",

      requires_registration: initial_data?.requires_registration ?? false,
      registration_start_date: initial_data?.registration_start_date ?? "",
      registration_end_date: initial_data?.registration_end_date ?? "",
      max_capacity: initial_data?.max_capacity ?? undefined,
      allow_guest_registration: initial_data?.allow_guest_registration ?? true,
      is_public: initial_data?.is_public ?? true,

      is_paid: initial_data?.is_paid ?? false,
      price: initial_data?.price ?? 0,
      currency: initial_data?.currency ?? "COP",
    },
  });

  const watchedLocationType = useWatch({
    control: form.control,
    name: "location_type",
  });
  const watchedChurchId = useWatch({
    control: form.control,
    name: "church_id",
  });
  const watchedRequiresRegistration = useWatch({
    control: form.control,
    name: "requires_registration",
  });
  const watchedIsPaid = useWatch({ control: form.control, name: "is_paid" });
  const watchedCurrency = useWatch({
    control: form.control,
    name: "currency",
  });
  const watchedStartDate = useWatch({
    control: form.control,
    name: "start_date",
  });
  const watchedRegStartDate = useWatch({
    control: form.control,
    name: "registration_start_date",
  });

  const onSubmit = async (data: EventFormData) => {
    const payload = {
      ...data,
      status: data.status ?? defaultStatus ?? "active",
      start_date: toSqlDateTime(data.start_date)!,
      end_date: toSqlDateTime(data.end_date)!,
      registration_start_date: data.requires_registration
        ? toSqlDateTime(data.registration_start_date)
        : null,
      registration_end_date: data.requires_registration
        ? toSqlDateTime(data.registration_end_date)
        : null,
    };

    if (mode === "create") {
      await createEvent.mutateAsync(payload);
    } else {
      await updateEvent.mutateAsync({ id: id!, ...payload });
    }
    if (onSuccess) {
      onSuccess();
      return;
    }
    router.push("/events");
    router.refresh();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Información General */}
      <div className="space-y-4">
        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("events.form.title_label")}
              </FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("events.form.title_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DateTimeField
            form={form}
            name="start_date"
            label={t("events.form.start_label")}
            placeholder={
              t("events.form.start_placeholder") ??
              "Seleccionar fecha y hora de inicio"
            }
          />
          <DateTimeField
            form={form}
            name="end_date"
            label={t("events.form.end_label")}
            placeholder={
              t("events.form.end_placeholder") ??
              "Seleccionar fecha y hora de fin"
            }
            minDate={
              watchedStartDate ? new Date(watchedStartDate) : undefined
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Controller
            control={form.control}
            name="location_type"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.location_type_label")}
                </FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) =>
                    field.onChange(val as EventLocationType)
                  }
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue placeholder={t("events.form.location_type_placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_person">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span>
                          {t("events.location_type.in_person")}
                        </span>
                      </div>
                    </SelectItem>
                    <SelectItem value="online">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-blue-600" aria-hidden="true" />
                        <span>
                          {t("events.location_type.online")}
                        </span>
                      </div>
                    </SelectItem>
                    <SelectItem value="hybrid">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-purple-600" aria-hidden="true" />
                        <span>
                          {t("events.location_type.hybrid")}
                        </span>
                      </div>
                    </SelectItem>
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
            name="location"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.location_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("events.form.location_placeholder")}
                  {...field}
                  value={field.value ?? ""}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {(watchedLocationType === "online" ||
            watchedLocationType === "hybrid") && (
            <Controller
              control={form.control}
              name="meeting_link"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("events.form.meeting_link_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("events.form.meeting_link_placeholder")}
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Controller
            control={form.control}
            name="category"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.category_label")}
                </FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value as EventFormData["category"])
                  }
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue
                      placeholder={t("events.form.category_placeholder")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="culto">{t("events.categories.culto")}</SelectItem>
                    <SelectItem value="conferencia">{t("events.categories.conferencia")}</SelectItem>
                    <SelectItem value="retiro">{t("events.categories.retiro")}</SelectItem>
                    <SelectItem value="reunión">{t("events.categories.reunion")}</SelectItem>
                    <SelectItem value="evento_especial">
                      {t("events.categories.evento_especial")}
                    </SelectItem>
                    <SelectItem value="taller">{t("events.categories.taller")}</SelectItem>
                    <SelectItem value="otro">{t("events.categories.otro")}</SelectItem>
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
            name="status"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.status_label") || "Estado"}
                </FieldLabel>
                <Select
                  value={field.value ?? "draft"}
                  onValueChange={(val) =>
                    field.onChange(val as EventFormData["status"])
                  }
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue placeholder={t("events.form.status_placeholder") || "Estado..."} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">
                      {t("events.statuses.draft_label") || "Borrador (Planeación)"}
                    </SelectItem>
                    <SelectItem value="active">
                      {t("events.statuses.active_label") || "Confirmado (Activo)"}
                    </SelectItem>
                    <SelectItem value="inactive">
                      {t("events.statuses.inactive_label") || "Inactivo"}
                    </SelectItem>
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
            name="target_audience"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.target_audience_label")}
                </FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) =>
                    field.onChange(val as EventTargetAudience)
                  }
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue placeholder={t("events.form.target_audience_placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">
                      {t("events.target_audience.general")}
                    </SelectItem>
                    <SelectItem value="youth">
                      {t("events.target_audience.youth")}
                    </SelectItem>
                    <SelectItem value="kids">
                      {t("events.target_audience.kids")}
                    </SelectItem>
                    <SelectItem value="men">
                      {t("events.target_audience.men")}
                    </SelectItem>
                    <SelectItem value="women">
                      {t("events.target_audience.women")}
                    </SelectItem>
                    <SelectItem value="couples">
                      {t("events.target_audience.couples")}
                    </SelectItem>
                    <SelectItem value="seniors">
                      {t("events.target_audience.seniors")}
                    </SelectItem>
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
            name="expected_attendees"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("events.form.attendees_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  type="number"
                  placeholder={t("events.form.attendees_placeholder")}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const val = e.target.value
                      ? parseInt(e.target.value)
                      : 0;
                    field.onChange(val);
                  }}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
      </div>

      {/* Sección Inscripción & Aforo */}
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <CardTitle className="text-base font-semibold">
                {t("events.form.registration_section_title") ||
                  "Inscripción & Aforo"}
              </CardTitle>
            </div>
            <Controller
              control={form.control}
              name="requires_registration"
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor={field.name}
                    className="text-sm font-normal text-muted-foreground cursor-pointer"
                  >
                    ¿Requiere inscripción previa?
                  </Label>
                  <Switch
                    id={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              )}
            />
          </div>
          <CardDescription>
            Configura los límites de aforo, el período de inscripción y
            permisos de invitados.
          </CardDescription>
        </CardHeader>

        {watchedRequiresRegistration && (
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <DateTimeField
                form={form}
                name="registration_start_date"
                label={
                  t("events.form.reg_start_label") ||
                  "Inicio de inscripciones"
                }
              />
              <DateTimeField
                form={form}
                name="registration_end_date"
                label={
                  t("events.form.reg_end_label") || "Cierre de inscripciones"
                }
                minDate={
                  watchedRegStartDate
                    ? new Date(watchedRegStartDate)
                    : undefined
                }
              />
              <Controller
                control={form.control}
                name="max_capacity"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("events.form.max_capacity_label") ||
                        "Aforo / Capacidad Máxima"}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type="number"
                      placeholder={t("events.form.max_capacity_unlimited_placeholder")}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.value
                          ? parseInt(e.target.value)
                          : undefined;
                        field.onChange(val);
                      }}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/40">
              <Controller
                control={form.control}
                name="allow_guest_registration"
                render={({ field, fieldState }) => (
                  <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs"
                  >
                    <FieldContent className="space-y-0.5">
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-sm font-medium"
                      >
                        Permitir registro de invitados
                      </FieldLabel>
                      <FieldDescription className="text-xs">
                        Permite que personas no registradas como miembros se
                        inscriban
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="is_public"
                render={({ field, fieldState }) => (
                  <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs"
                  >
                    <FieldContent className="space-y-0.5">
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-sm font-medium"
                      >
                        Visibilidad e inscripción pública
                      </FieldLabel>
                      <FieldDescription className="text-xs">
                        El evento será visible para inscripciones públicas en
                        la web / app
                      </FieldDescription>
                    </FieldContent>
                    <Switch
                      id={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Sección Precio y Cobro */}
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <CardTitle className="text-base font-semibold">
                {t("events.form.payment_section_title")}
              </CardTitle>
            </div>
            <Controller
              control={form.control}
              name="is_paid"
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor={field.name}
                    className="text-sm font-normal text-muted-foreground cursor-pointer"
                  >
                    {t("events.form.is_paid_label")}
                  </Label>
                  <Switch
                    id={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-label={t("events.form.is_paid_label")}
                  />
                </div>
              )}
            />
          </div>
          <CardDescription>
            {t("events.form.is_paid_description")}
          </CardDescription>
        </CardHeader>

        {watchedIsPaid && (
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <PriceField
                form={form}
                name="price"
                label={t("events.form.price_label")}
                placeholder={t("events.form.price_placeholder")}
                currency={watchedCurrency || "COP"}
              />

              <CurrencySelectField
                form={form}
                name="currency"
                label={t("events.form.currency_label")}
              />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Organización, Archivos y Notificaciones */}
      <div className="space-y-4">
        <Controller
          control={form.control}
          name="church_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("events.form.church_label")}
              </FieldLabel>
              <ChruchComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) =>
                  field.onChange(val ? Number(val) : undefined)
                }
                placeholder={t("events.form.church_placeholder")}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <FilePickerField
          label={t("events.form.upload_title")}
          value={selectedFile}
          onChange={(file) => {
            setSelectedFile(file);
            form.setValue("file_id", file?.id ?? null);
          }}
          accept={["image/*"]}
          churchId={watchedChurchId}
        />

        <NotificationRecipientsField form={form} />

        <Controller
          control={form.control}
          name="description"
          render={({ fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="space-y-2">
              <FieldLabel>{t("events.form.desc_label")}</FieldLabel>
              <RichTextEditor
                ref={editorRef}
                className="border rounded-md"
                onReady={handleEditorReady}
                onChange={(_markdown, html) => {
                  form.setValue("description", html, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>

      {/* Acciones */}
      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting
            ? t("events.form.btn_saving")
            : mode === "create"
              ? t("events.form.btn_create")
              : t("events.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
