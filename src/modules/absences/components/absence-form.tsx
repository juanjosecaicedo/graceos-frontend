"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Palmtree,
  Stethoscope,
  Clock,
  FileText,
  Loader2,
  Briefcase,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { useAbsencesMutations } from "../hooks/useAbsencesMutations";
import { useVacationBalance } from "../hooks/useAbsencesQueries";
import { usePublicAbsenceVacationBalance } from "../hooks/usePublicAbsences";
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries";
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries";
import { MemberLookupData } from "@/modules/members/api-client/members";
import { VacationBalanceCard } from "./vacation-balance-card";
import {
  AbsenceResource,
  AbsenceCategory,
  AbsenceType,
  CreateAbsenceData,
  ABSENCE_CATEGORY_LABELS,
  ABSENCE_TYPE_LABELS,
  CATEGORY_TYPES,
} from "../types";
import { getAbsenceSchema, AbsenceFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";
import ChurchComboboxField from "@/components/church-field";

export interface AbsenceFormProps {
  initialData?: AbsenceResource;
  mode: "create" | "edit";
  defaultAbsentableType?: "employee" | "pastor";
  defaultAbsentableId?: number;
  defaultChurchId?: number;
  onSuccess?: () => void;
  isPublic?: boolean;
  member?: MemberLookupData;
  onSubmitOverride?: (data: AbsenceFormData) => Promise<void> | void;
  isSubmittingOverride?: boolean;
  onCancel?: () => void;
}

export function AbsenceForm({
  initialData,
  mode,
  defaultAbsentableType,
  defaultAbsentableId,
  defaultChurchId,
  onSuccess,
  isPublic = false,
  member,
  onSubmitOverride,
  isSubmittingOverride = false,
  onCancel,
}: AbsenceFormProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update, isLoading } = useAbsencesMutations();

  const isStaff = isPublic
    ? Boolean(member?.is_pastor || member?.is_employee)
    : true;

  const effectiveChurchId =
    isPublic && member?.church_id
      ? Number(member.church_id)
      : defaultChurchId || 1;

  const defaultAbsentableTypeValue = useMemo<"employee" | "pastor">(() => {
    if (initialData) {
      return initialData.attributes.absentable_type
        .toLowerCase()
        .includes("employee")
        ? "employee"
        : "pastor";
    }
    if (isPublic && member) {
      if (member.is_pastor && !member.is_employee) return "pastor";
      if (member.is_employee && !member.is_pastor) return "employee";
    }
    return defaultAbsentableType || "employee";
  }, [initialData, defaultAbsentableType, isPublic, member]);

  const defaultAbsentableIdValue = useMemo<number>(() => {
    if (initialData?.attributes.absentable_id) {
      return initialData.attributes.absentable_id;
    }
    if (isPublic && member) {
      if (defaultAbsentableTypeValue === "pastor") {
        return Number(member.pastor_id || member.id);
      }
      return Number(member.employee_id || member.id);
    }
    return defaultAbsentableId || 0;
  }, [
    initialData,
    isPublic,
    member,
    defaultAbsentableTypeValue,
    defaultAbsentableId,
  ]);

  const defaultValues = useMemo<AbsenceFormData>(() => {
    return {
      church_id: initialData?.attributes.church_id || effectiveChurchId,
      absentable_type: defaultAbsentableTypeValue,
      absentable_id: defaultAbsentableIdValue,
      category: initialData?.attributes.category || "vacation",
      type: initialData?.attributes.type || "vacation",
      start_date: initialData?.attributes.start_date || "",
      end_date: initialData?.attributes.end_date || "",
      days_count: initialData?.attributes.days_count || 1,
      is_paid:
        initialData?.attributes.is_paid !== undefined
          ? initialData.attributes.is_paid
          : true,
      reason: initialData?.attributes.reason || "",
      entity_name: initialData?.attributes.entity_name || "",
      notes: initialData?.attributes.notes || "",
      certificate: null,
    };
  }, [
    initialData,
    effectiveChurchId,
    defaultAbsentableTypeValue,
    defaultAbsentableIdValue,
  ]);

  const form = useForm<AbsenceFormData>({
    mode: "onChange",
    resolver: (values, context, options) =>
      zodResolver(
        getAbsenceSchema(t, {
          maxVacationDays: availableVacationDays,
        }),
      )(values, context, options),
    defaultValues,
  });

  useEffect(() => {
    if (initialData) {
      form.reset(defaultValues);
    }
  }, [initialData, defaultValues, form]);

  const churchId = useWatch({ control: form.control, name: "church_id" });
  const absentableType = useWatch({
    control: form.control,
    name: "absentable_type",
  });
  const absentableId = useWatch({
    control: form.control,
    name: "absentable_id",
  });
  const category = useWatch({ control: form.control, name: "category" });
  const type = useWatch({ control: form.control, name: "type" });
  const daysCount = useWatch({ control: form.control, name: "days_count" });
  const isPaid = useWatch({ control: form.control, name: "is_paid" });
  const startDate = useWatch({ control: form.control, name: "start_date" });
  const endDate = useWatch({ control: form.control, name: "end_date" });

  // Fetch employees and pastors for selector (admin only)
  const { data: employeesData } = useEmployees(
    { church_id: churchId, per_page: 100 },
    { enabled: !isPublic && !defaultAbsentableId && !!churchId },
  );

  const { data: pastorsData } = usePastors(
    { church_id: churchId, per_page: 100 },
    { enabled: !isPublic && !defaultAbsentableId && !!churchId },
  );

  // Vacation balance preview when vacation is chosen
  const { data: adminVacationBalance, isLoading: adminBalanceLoading } =
    useVacationBalance(
      {
        absentable_type: absentableType,
        absentable_id: absentableId,
      },
      { enabled: !isPublic && category === "vacation" && !!absentableId },
    );

  const { data: publicVacationBalance, isLoading: publicBalanceLoading } =
    usePublicAbsenceVacationBalance({
      member_id: member?.id,
      document_number: member?.document_number,
      enabled: Boolean(isPublic && isStaff && category === "vacation"),
    });

  const vacationBalance = isPublic
    ? publicVacationBalance
    : adminVacationBalance;
  const balanceLoading = isPublic
    ? publicBalanceLoading
    : adminBalanceLoading;

  const currentRequestedDays =
    mode === "edit" && initialData?.attributes.status === "requested"
      ? initialData.attributes.days_count
      : 0;

  const availableVacationDays = vacationBalance
    ? (vacationBalance.remaining_days ?? 0) + currentRequestedDays
    : undefined;

  const dateRange: DateRange | undefined = useMemo(() => {
    if (!startDate) return undefined;
    const parseLocalDate = (dateStr: string) => {
      const [year, month, day] = dateStr.split("-").map(Number);
      return new Date(year, month - 1, day);
    };
    return {
      from: parseLocalDate(startDate),
      to: endDate ? parseLocalDate(endDate) : undefined,
    };
  }, [startDate, endDate]);

  const handleDateRangeChange = (range: DateRange | undefined) => {
    if (range?.from) {
      const fromStr = format(range.from, "yyyy-MM-dd");
      form.setValue("start_date", fromStr, {
        shouldValidate: true,
        shouldDirty: true,
      });
      if (range.to) {
        const toStr = format(range.to, "yyyy-MM-dd");
        form.setValue("end_date", toStr, {
          shouldValidate: true,
          shouldDirty: true,
        });
        const diffMs = range.to.getTime() - range.from.getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
        form.setValue("days_count", Math.max(1, diffDays), {
          shouldValidate: true,
          shouldDirty: true,
        });
      } else {
        form.setValue("end_date", "", {
          shouldValidate: true,
          shouldDirty: true,
        });
        form.setValue("days_count", 1, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    } else {
      form.setValue("start_date", "", {
        shouldValidate: true,
        shouldDirty: true,
      });
      form.setValue("end_date", "", {
        shouldValidate: true,
        shouldDirty: true,
      });
      form.setValue("days_count", 1, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const isBusy = isSubmittingOverride || isLoading;

  const onSubmit = async (values: AbsenceFormData) => {
    if (onSubmitOverride) {
      await onSubmitOverride(values);
      return;
    }

    const payload: CreateAbsenceData = {
      church_id: values.church_id,
      absentable_type: values.absentable_type,
      absentable_id: values.absentable_id,
      category: values.category,
      type: values.type,
      start_date: values.start_date,
      end_date: values.end_date,
      days_count: values.days_count,
      is_paid: values.is_paid,
      reason: values.reason || undefined,
      entity_name: values.entity_name || undefined,
      notes: values.notes || undefined,
      certificate: values.certificate || undefined,
    };

    if (mode === "create") {
      create.mutate(payload, {
        onSuccess: () => {
          if (onSuccess) onSuccess();
          else router.push("/absences");
        },
      });
    } else if (mode === "edit" && initialData) {
      update.mutate(
        { id: initialData.id, ...payload },
        {
          onSuccess: () => {
            if (onSuccess) onSuccess();
            else router.push("/absences");
          },
        },
      );
    }
  };

  if (isPublic && !isStaff) {
    return (
      <div className="p-8 text-center space-y-4 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 my-4">
        <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="h-7 w-7" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h3 className="text-lg font-bold text-foreground">
            {t('absences.public.creation_disabled_title') || 'Creation not enabled for general members'}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t('absences.public.creation_disabled_description') || 'Absence, vacation, and leave requests are only available to pastors and church staff under contract.'}
          </p>
        </div>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            {t('absences.public.back_to_my_requests') || 'Back to my requests'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Beneficiary Section */}
          {isPublic && member ? (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("absences.beneficiary_type") || "Solicitante de la Ausencia"}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("absences.form.beneficiary_description") ||
                    "Personal que registra la solicitud de ausencia o permiso"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {member.full_name ||
                          `${member.first_name} ${member.last_name}`}
                      </span>
                      {absentableType === "pastor" ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                          Pastor
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-secondary/20 text-secondary-foreground text-xs font-semibold">
                          Colaborador
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Documento: {member.document_number}{" "}
                      {member.email ? `• ${member.email}` : ""}
                    </p>
                  </div>

                  {member.is_pastor && member.is_employee && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        Solicitar como:
                      </span>
                      <Select
                        value={absentableType}
                        onValueChange={(val: string) => {
                          const typedVal = val as "employee" | "pastor";
                          form.setValue("absentable_type", typedVal, {
                            shouldValidate: true,
                          });
                          form.setValue(
                            "absentable_id",
                            typedVal === "pastor"
                              ? Number(member.pastor_id || member.id)
                              : Number(member.employee_id || member.id),
                            { shouldValidate: true }
                          );
                        }}
                      >
                        <SelectTrigger className="w-36 h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="employee">Colaborador</SelectItem>
                          <SelectItem value="pastor">Pastor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                  {t("absences.form.beneficiary_section")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("absences.form.beneficiary_description")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup className="space-y-4">
                  {/* Church Selector if not fixed */}
                  {!defaultChurchId && (
                    <Controller
                      name="church_id"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            {t("absences.church")} *
                          </FieldLabel>
                          <ChurchComboboxField
                            type="openField"
                            value={field.value}
                            onChange={(val) => {
                              field.onChange(Number(val));
                              if (!defaultAbsentableId) {
                                form.setValue("absentable_id", 0);
                                form.clearErrors("absentable_id");
                              }
                            }}
                            placeholder={t("absences.form.select_church")}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  )}

                  {/* Beneficiary Type (Employee vs Pastor) */}
                  {!defaultAbsentableId && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Controller
                        name="absentable_type"
                        control={form.control}
                        render={({ field, fieldState }) => (
                          <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>
                              {t("absences.beneficiary_type")} *
                            </FieldLabel>
                            <Select
                              value={field.value}
                              onValueChange={(val: string) => {
                                const typedVal = val as "employee" | "pastor";
                                field.onChange(typedVal);
                                form.setValue("absentable_id", 0);
                                form.clearErrors("absentable_id");
                              }}
                            >
                              <SelectTrigger
                                id={field.name}
                                aria-invalid={fieldState.invalid}
                                className="w-full"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="employee">
                                  <div className="flex items-center gap-2">
                                    <Briefcase className="h-4 w-4 text-primary" />
                                    <span>{t("absences.employee")}</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="pastor">
                                  <div className="flex items-center gap-2">
                                    <UserCheck className="h-4 w-4 text-primary" />
                                    <span>{t("absences.pastor")}</span>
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

                      {/* Beneficiary Person Select */}
                      <Controller
                        name="absentable_id"
                        control={form.control}
                        render={({ field, fieldState }) => (
                          <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>
                              {absentableType === "employee"
                                ? t("absences.select_employee")
                                : t("absences.select_pastor")}{" "}
                              *
                            </FieldLabel>
                            <Select
                              value={field.value ? String(field.value) : ""}
                              onValueChange={(val) => {
                                const num = Number(val);
                                field.onChange(num);
                                form.setValue("absentable_id", num, {
                                  shouldValidate: true,
                                  shouldDirty: true,
                                });
                                form.clearErrors("absentable_id");
                              }}
                            >
                              <SelectTrigger
                                id={field.name}
                                aria-invalid={fieldState.invalid}
                                className="w-full"
                              >
                                <SelectValue
                                  placeholder={t("absences.select_person")}
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {absentableType === "employee"
                                  ? employeesData?.data?.map((emp) => {
                                      const m = emp.attributes.member?.data;
                                      const name =
                                        m?.full_name ||
                                        `${m?.first_name ?? ""} ${m?.last_name ?? ""}`.trim();
                                      return (
                                        <SelectItem
                                          key={emp.id}
                                          value={String(emp.id)}
                                        >
                                          {name} ({emp.attributes.position})
                                        </SelectItem>
                                      );
                                    })
                                  : pastorsData?.data?.map((pst) => {
                                      const m = pst.attributes.member?.data;
                                      const name =
                                        m?.full_name ||
                                        `${m?.first_name ?? ""} ${m?.last_name ?? ""}`.trim();
                                      return (
                                        <SelectItem
                                          key={pst.id}
                                          value={String(pst.id)}
                                        >
                                          {name} ({pst.attributes.pastoral_role})
                                        </SelectItem>
                                      );
                                    })}
                              </SelectContent>
                            </Select>
                            {fieldState.invalid && (
                              <FieldError errors={[fieldState.error]} />
                            )}
                          </Field>
                        )}
                      />
                    </div>
                  )}
                </FieldGroup>
              </CardContent>
            </Card>
          )}

          {/* Absence Details */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold">
                {t("absences.form.details_section")}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("absences.form.details_description")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="space-y-4">
                {/* Category & Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="category"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("absences.category")} *
                        </FieldLabel>
                        <Select
                          value={field.value}
                          onValueChange={(val: string) => {
                            const newCat = val as AbsenceCategory;
                            field.onChange(newCat);
                            const validTypes = CATEGORY_TYPES[newCat];
                            if (validTypes.length > 0) {
                              const defaultType = validTypes[0];
                              form.setValue("type", defaultType, {
                                shouldValidate: true,
                              });
                              if (defaultType === "unpaid_leave") {
                                form.setValue("is_paid", false, {
                                  shouldValidate: true,
                                });
                              } else {
                                form.setValue("is_paid", true, {
                                  shouldValidate: true,
                                });
                              }
                            }
                          }}
                        >
                          <SelectTrigger
                            id={field.name}
                            aria-invalid={fieldState.invalid}
                            className="w-full"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vacation">
                              <div className="flex items-center gap-2">
                                <Palmtree className="h-4 w-4 text-amber-500" />
                                <span>{t("absences.categories.vacation")}</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="illness">
                              <div className="flex items-center gap-2">
                                <Stethoscope className="h-4 w-4 text-rose-500" />
                                <span>{t("absences.categories.illness")}</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="other">
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-500" />
                                <span>{t("absences.categories.other")}</span>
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
                    name="type"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("absences.type")} *
                        </FieldLabel>
                        <Select
                          value={field.value}
                          onValueChange={(val: string) => {
                            const newType = val as AbsenceType;
                            field.onChange(newType);
                            if (newType === "unpaid_leave") {
                              form.setValue("is_paid", false, {
                                shouldValidate: true,
                              });
                            } else {
                              form.setValue("is_paid", true, {
                                shouldValidate: true,
                              });
                            }
                          }}
                        >
                          <SelectTrigger
                            id={field.name}
                            aria-invalid={fieldState.invalid}
                            className="w-full"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORY_TYPES[category]?.map((typ) => (
                              <SelectItem key={typ} value={typ}>
                                {t(ABSENCE_TYPE_LABELS[typ] ?? typ)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </div>

                {/* Dates & Days */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    data-invalid={
                      !!form.formState.errors.start_date ||
                      !!form.formState.errors.end_date
                    }
                  >
                    <FieldLabel htmlFor="absence-date-range">
                      {t("absences.date_range")} *
                    </FieldLabel>
                    <DatePickerWithRange
                      id="absence-date-range"
                      date={dateRange}
                      setDate={handleDateRangeChange}
                      placeholder={t("absences.select_date_range")}
                      error={
                        !!form.formState.errors.start_date ||
                        !!form.formState.errors.end_date
                      }
                    />
                    {(form.formState.errors.start_date ||
                      form.formState.errors.end_date) && (
                      <FieldError
                        errors={[
                          form.formState.errors.start_date,
                          form.formState.errors.end_date,
                        ].filter(Boolean)}
                      />
                    )}
                  </Field>

                  <Controller
                    name="days_count"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          {t("absences.days_count")} *
                        </FieldLabel>
                        <Input
                          id={field.name}
                          type="number"
                          step="0.5"
                          min="0.5"
                          aria-invalid={fieldState.invalid}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </div>

                {/* Is Paid Toggle */}
                <Controller
                  name="is_paid"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="p-3 border rounded-lg bg-muted/20">
                      <Field
                        orientation="horizontal"
                        data-invalid={fieldState.invalid}
                        className="justify-between items-center"
                      >
                        <FieldContent>
                          <FieldLabel
                            htmlFor={field.name}
                            className="text-xs font-semibold"
                          >
                            {t("absences.is_paid")}
                          </FieldLabel>
                          <FieldDescription className="text-xs text-muted-foreground">
                            {t("absences.is_paid_description")}
                          </FieldDescription>
                        </FieldContent>
                        <Switch
                          id={field.name}
                          checked={!!field.value}
                          onCheckedChange={field.onChange}
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    </div>
                  )}
                />

                {/* Medical certificate & Entity name if illness */}
                {category === "illness" && (
                  <div className="p-4 border rounded-lg bg-rose-500/[0.02] border-rose-500/20 space-y-4">
                    <div className="flex items-center gap-2 text-rose-600 font-semibold text-xs">
                      <Stethoscope className="h-4 w-4" />
                      <span>{t("absences.medical_info")}</span>
                    </div>

                    <Controller
                      name="entity_name"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            {t("absences.medical_entity")}
                          </FieldLabel>
                          <Input
                            id={field.name}
                            placeholder={t(
                              "absences.medical_entity_placeholder",
                            )}
                            aria-invalid={fieldState.invalid}
                            value={field.value ?? ""}
                            onChange={field.onChange}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />

                    <Controller
                      name="certificate"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="absence-certificate-file">
                            {t("absences.certificate_file")}
                          </FieldLabel>
                          <Input
                            id="absence-certificate-file"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            aria-invalid={fieldState.invalid}
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              field.onChange(file);
                            }}
                            className="cursor-pointer file:text-primary file:cursor-pointer"
                          />
                          {initialData?.attributes.certificate_url &&
                            !field.value && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                                <FileText className="size-3.5 text-primary" />
                                <span>
                                  {t("absences.current_file")}:{" "}
                                  <a
                                    href={initialData.attributes.certificate_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary underline"
                                  >
                                    {initialData.attributes.certificate_name ||
                                      t("absences.view_file")}
                                  </a>
                                </span>
                              </p>
                            )}
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </div>
                )}

                {/* Reason & Notes */}
                <Controller
                  name="reason"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("absences.reason")}
                      </FieldLabel>
                      <Textarea
                        id={field.name}
                        placeholder={t("absences.reason_placeholder")}
                        aria-invalid={fieldState.invalid}
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        className="resize-none h-20"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="notes"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("absences.notes")}
                      </FieldLabel>
                      <Textarea
                        id={field.name}
                        placeholder={t("absences.notes_placeholder")}
                        aria-invalid={fieldState.invalid}
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        className="resize-none h-16"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Vacation Balance & Summary */}
        <div className="space-y-6">
          {category === "vacation" && (
            <VacationBalanceCard
              balance={vacationBalance}
              isLoading={balanceLoading}
            />
          )}

          <Card className="bg-muted/10 border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                {t("absences.summary_card.title")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {t("absences.category")}:
                </span>
                <span className="font-semibold text-foreground">
                  {t(ABSENCE_CATEGORY_LABELS[category] ?? category)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {t("absences.type")}:
                </span>
                <span className="font-semibold text-foreground">
                  {t(ABSENCE_TYPE_LABELS[type] ?? type)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {t("absences.date_range")}:
                </span>
                <span className="font-semibold text-foreground">
                  {startDate && endDate ? `${startDate} → ${endDate}` : "-"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {t("absences.duration")}:
                </span>
                <span className="font-semibold text-foreground font-mono">
                  {daysCount} {t("absences.days")}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {t("absences.is_paid")}:
                </span>
                <span className="font-semibold text-foreground">
                  {isPaid ? t("common.yes") : t("common.no")}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex flex-col gap-2">
            <Button type="submit" disabled={isBusy} className="w-full">
              {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create"
                ? isPublic
                  ? (t("absences.submit") || "Enviar Solicitud")
                  : t("absences.actions.create")
                : t("absences.actions.save")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (onCancel) onCancel();
                else router.back();
              }}
              disabled={isBusy}
              className="w-full"
            >
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
