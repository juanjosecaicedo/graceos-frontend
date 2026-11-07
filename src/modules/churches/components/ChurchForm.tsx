"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getChurchSchema,
  type ChurchFormData,
} from "@/modules/churches/validations";
import { ChurchAttributes } from "@/modules/churches/types";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";
import { useTranslation } from "@/context/i18n-context";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CountryField } from "@/components/form/country-field";
import ChruchComboboxField from "@/components/church-field";
import MemberComboboxField from "@/components/member-field";
import { COLORS, DEFAULT_COLOR } from "@/lib/utils";
import { Check, MapPin } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

interface ChurchFormProps {
  mode: "create" | "edit";
  initial_data?: ChurchAttributes;
  id?: string | number;
}

export function ChurchForm({ mode, initial_data, id }: ChurchFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update } = useChurchesMutations();
  const { data: districtsData } = useDistricts({ per_page: 100 });

  const form = useForm<ChurchFormData>({
    resolver: zodResolver(getChurchSchema(t)),
    defaultValues: {
      name: initial_data?.name ?? "",
      type: initial_data?.type ?? "church",
      address: initial_data?.address ?? "",
      city: initial_data?.city ?? "",
      state: initial_data?.state ?? "",
      email: initial_data?.email ?? "",
      foundation_date: initial_data?.foundation_date ?? "",
      latitude: initial_data?.latitude ?? null,
      longitude: initial_data?.longitude ?? null,
      status: initial_data?.status ?? "active",
      color: initial_data?.color ?? DEFAULT_COLOR,
      district_id: initial_data?.district_id ?? null,
      parent_id: initial_data?.parent_id ?? null,
      responsible_id: initial_data?.responsible_id ?? null,
      assistant_id: initial_data?.assistant_id ?? null,
      logo_id: initial_data?.logo_id ?? null,
      country: initial_data?.country ?? "co",
    },
  });

  const onSubmit = async (data: ChurchFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data);
    } else {
      await update.mutateAsync({ id: id!, ...data });
    }
    router.push("/churches");
    router.refresh();
  };

  const isSubmitting =
    form.formState.isSubmitting || create.isPending || update.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.name_label")}
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.name_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="type"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.type_label")}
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
                    <SelectValue
                      placeholder={t("churches.form.type_placeholder")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="church">
                      {t("churches.types.church")}
                    </SelectItem>
                    <SelectItem value="child_church">
                      {t("churches.types.child_church")}
                    </SelectItem>
                    <SelectItem value="cell">
                      {t("churches.types.cell")}
                    </SelectItem>
                    <SelectItem value="preaching_point">
                      {t("churches.types.preaching_point")}
                    </SelectItem>
                    <SelectItem value="mission_field">
                      {t("churches.types.mission_field")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="address"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.address_label")}
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.address_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="flex gap-4 w-full items-end">
            <Controller
              control={form.control}
              name="latitude"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="w-full">
                  <FieldLabel htmlFor={field.name}>
                    {t("churches.form.latitude_label")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("churches.form.latitude_placeholder")}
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
              name="longitude"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="w-full">
                  <FieldLabel htmlFor={field.name}>
                    {t("churches.form.longitude_label")}
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("churches.form.longitude_placeholder")}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="shrink-0 mb-0.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="secondary"
                    aria-label={t("churches.form.use_my_location")}
                    title={t("churches.form.use_my_location")}
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition((position) => {
                          form.setValue(
                            "latitude",
                            position.coords.latitude.toString(),
                          );
                          form.setValue(
                            "longitude",
                            position.coords.longitude.toString(),
                          );
                        });
                      }
                    }}
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t("churches.form.use_my_location")}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <CountryField
            control={form.control}
            name="country"
            label={t("churches.form.country_label")}
            placeholder={t("churches.form.country_placeholder")}
          />

          <Controller
            control={form.control}
            name="city"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.city_label")}
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.city_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="state"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.state_label")}
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.state_placeholder")}
                  value={field.value ?? ""}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.email_label")}
                </FieldLabel>
                <Input
                  {...field}
                  type="email"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.email_placeholder")}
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
            name="color"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.color_label")}
                </FieldLabel>
                <div
                  className="flex items-center gap-2 flex-wrap pt-1"
                  role="radiogroup"
                  aria-label={t("churches.form.color_label")}
                >
                  {COLORS.map((c) => {
                    const isSelected =
                      (field.value || DEFAULT_COLOR).toLowerCase() ===
                      c.value.toLowerCase();
                    return (
                      <button
                        key={c.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={c.label}
                        onClick={() => field.onChange(c.value)}
                        className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        style={{
                          backgroundColor: c.value,
                          borderColor: isSelected
                            ? "var(--foreground, #000)"
                            : "transparent",
                        }}
                        title={c.label}
                      >
                        {isSelected && (
                          <Check className="size-3.5 text-white drop-shadow-xs" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="foundation_date"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.foundation_date_label")}
                </FieldLabel>
                <Input
                  {...field}
                  type="date"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t("churches.form.foundation_date_placeholder")}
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
            name="status"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.status_label")}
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
                    <SelectValue
                      placeholder={t("churches.form.status_placeholder")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      {t("churches.statuses.active")}
                    </SelectItem>
                    <SelectItem value="development">
                      {t("churches.statuses.development")}
                    </SelectItem>
                    <SelectItem value="inactive">
                      {t("churches.statuses.inactive")}
                    </SelectItem>
                    <SelectItem value="closed">
                      {t("churches.statuses.closed")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="responsible_id"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="flex flex-col"
              >
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.responsible_label")}
                </FieldLabel>
                <MemberComboboxField
                  type="openField"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  value={field.value ? Number(field.value) : undefined}
                  onChange={(val) => field.onChange(val ?? null)}
                  placeholder={t("churches.form.responsible_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="assistant_id"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="flex flex-col"
              >
                <FieldLabel htmlFor={field.name}>
                  {t("churches.form.assistant_label")}
                </FieldLabel>
                <MemberComboboxField
                  type="openField"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  value={field.value ? Number(field.value) : undefined}
                  onChange={(val) => field.onChange(val ?? null)}
                  placeholder={t("churches.form.assistant_placeholder")}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <Controller
          control={form.control}
          name="parent_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("churches.form.parent_label")}
              </FieldLabel>
              <ChruchComboboxField
                type="openField"
                inChurch={true}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ? Number(val) : null)}
                placeholder={t("churches.form.parent_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="district_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("churches.form.district_label")}
              </FieldLabel>
              <Select
                value={field.value ? String(field.value) : "none"}
                onValueChange={(val) =>
                  field.onChange(val === "none" ? null : Number(val))
                }
              >
                <SelectTrigger
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  className="w-full"
                >
                  <SelectValue
                    placeholder={t("churches.form.district_placeholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {t("common.none")}
                  </SelectItem>
                  {(districtsData?.data || []).map((district) => (
                    <SelectItem key={district.id} value={String(district.id)}>
                      {district.attributes.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t("churches.form.btn_saving")
            : mode === "create"
              ? t("churches.form.btn_create")
              : t("churches.form.btn_update")}
        </Button>
      </div>
    </form>
  );
}
