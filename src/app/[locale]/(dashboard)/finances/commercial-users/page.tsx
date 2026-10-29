"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Controller, useForm } from "react-hook-form";
import {
  CommercialUserFormData,
  commercialUserSchema,
  commercialUserStep1Schema,
} from "@/modules/commercial-users/validations/commercial-users";
import { DataTable } from "@/components/data-table";
import { useMemo, useState } from "react";
import {
  CommercialUserResource,
  Filters,
} from "@/modules/commercial-users/types/commercial-users";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ShoppingBagIcon } from "lucide-react";
import { useCommercialUsersQuery } from "@/modules/commercial-users/hooks/useCommercialUsersQueries";
import { useCommercialUsersMutations } from "@/modules/commercial-users/hooks/useCommercialUsersMutations";
import { SiigoImportDialog } from "@/modules/commercial-users/components/siigo-import-dialog";
import { handleGenericFilterChange } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

const documentTypes = [
  "NIT",
  "Cédula de ciudadanía",
  "Cédula de extranjería",
  "Pasaporte",
  "Otro",
] as const;
const personTypes = ["Persona natural", "Persona jurídica"] as const;
const businessPartnerTypes = [
  "Proveedor",
  "Cliente",
  "Proveedor y Cliente",
] as const;
const sectors = ["Comercial", "Industrial", "Servicios", "Otro"] as const;

export default function CommercialUsers() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selected, setSelected] = useState<CommercialUserResource | null>(null);
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_commercial_users");
  const canDelete = hasPermission("delete_commercial_users");

  const form = useForm<CommercialUserFormData>({
    resolver: zodResolver(commercialUserSchema),
    defaultValues: {},
  });
  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { data, isLoading } = useCommercialUsersQuery(filtersData);
  const rows = useMemo(() => data?.data || [], [data]);

  const pagination = useMemo(
    () => ({
      page: data?.meta.current_page || 1,
      pageSize: data?.meta.per_page || 10,
      total: data?.meta.total || 0,
    }),
    [data],
  );

  const {
    create,
    update,
    destroy,
    isLoading: isMutating,
  } = useCommercialUsersMutations();

  const onSubmit = (values: CommercialUserFormData) => {
    if (selected) {
      update.mutate({ id: selected.id, ...values });
    } else {
      create.mutate(values);
    }
    setIsDialogOpen(false);
    setSelected(null);
    setCurrentStep(1);
    form.reset({});
  };

  const columns: ColumnDef<CommercialUserResource>[] = [
    {
      id: "name",
      accessorFn: (row) => row.attributes.name,
      header: t("commercial_users.columns.name"),
    },
    {
      id: "commercial_name",
      accessorFn: (row) => row.attributes.commercial_name,
      header: t("commercial_users.columns.commercial_name"),
    },
    {
      id: "document_type",
      accessorFn: (row) => row.attributes.document_type,
      header: t("commercial_users.columns.document_type"),
    },
    {
      id: "document",
      accessorFn: (row) => row.attributes.document,
      header: t("commercial_users.columns.document"),
    },
    {
      id: "sector",
      accessorFn: (row) => row.attributes.sector,
      header: t("commercial_users.columns.sector"),
    },
    {
      id: "person_type",
      accessorFn: (row) => row.attributes.person_type,
      header: t("commercial_users.columns.person_type"),
    },
    {
      id: "business_partner_type",
      accessorFn: (row) => row.attributes.business_partner_type,
      header: t("commercial_users.columns.business_partner_type"),
    },
    {
      id: "phones",
      header: t("commercial_users.columns.phones"),
      cell: ({ row }) => {
        const contact =
          row.original.attributes.contact_information?.data?.attributes;
        return (
          <>
            {contact?.phone}{" "}
            {contact?.phone2 && <span>({contact.phone2})</span>}
          </>
        );
      },
    },
    {
      id: "email",
      header: t("commercial_users.columns.email"),
      cell: ({ row }) =>
        row.original.attributes.contact_information?.data?.attributes.email,
    },
    {
      id: "metadata",
      header: t("commercial_users.columns.metadata"),
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground text-nowrap">
              {t("commercial_users.created_at", { date: created_at })}
            </span>
            <span className="text-sm text-muted-foreground text-nowrap">
              {t("commercial_users.updated_at", { date: updated_at })}
            </span>
          </div>
        );
      },
    },
  ];

  const handleEdit = (item: CommercialUserResource) => {
    setSelected(item);
    const contact = item.attributes.contact_information?.data?.attributes;
    form.reset({
      document_type: item.attributes
        .document_type as CommercialUserFormData["document_type"],
      document: item.attributes.document,
      name: item.attributes.name,
      commercial_name: item.attributes.commercial_name || "",
      person_type: item.attributes
        .person_type as CommercialUserFormData["person_type"],
      business_partner_type: item.attributes
        .business_partner_type as CommercialUserFormData["business_partner_type"],
      sector: item.attributes.sector as CommercialUserFormData["sector"],
      ciiu: item.attributes.ciiu || "",
      address: contact?.address || "",
      city: contact?.city || "",
      state: contact?.state || "",
      country: contact?.country || "",
      zip_code: contact?.zip_code || "",
      phone: contact?.phone || "",
      phone2: contact?.phone2 || "",
      email: contact?.email || "",
    });
    setCurrentStep(1);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string | number) => {
    destroy.mutate(id);
  };

  return (
    <LayoutPage
      permission_view={"view_commercial_users"}
      breadcrumbs={[{ label: t("commercial_users.title") }]}
      title={t("commercial_users.title")}
      description={t("commercial_users.description")}
    >
      <DataTable
        columns={columns}
        data={rows}
        loading={isLoading}
        toolbar={
          <PermissionGuard permissions={["view_commercial_users"]}>
            <Dialog
              open={isDialogOpen}
              onOpenChange={(v) => {
                setIsDialogOpen(v);
                if (!v) {
                  setSelected(null);
                  setCurrentStep(1);
                  form.reset({});
                }
              }}
            >
              <DialogTrigger asChild>
                <Button>
                  <ShoppingBagIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  {t("commercial_users.btn_new")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[640px]">
                <DialogHeader>
                  <DialogTitle>
                    {selected
                      ? t("commercial_users.dialog.edit_title")
                      : t("commercial_users.dialog.create_title")}
                  </DialogTitle>
                  <DialogDescription>
                    {selected
                      ? t("commercial_users.dialog.edit_desc")
                      : t("commercial_users.dialog.create_desc")}
                  </DialogDescription>
                </DialogHeader>

                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <Stepper value={currentStep} onValueChange={setCurrentStep}>
                    <StepperNav>
                      <StepperItem step={1}>
                        <StepperTrigger>
                          <StepperIndicator>1</StepperIndicator>
                          <StepperTitle>
                            {t("commercial_users.steps.general_data")}
                          </StepperTitle>
                        </StepperTrigger>
                      </StepperItem>
                      <StepperItem step={2}>
                        <StepperTrigger>
                          <StepperIndicator>2</StepperIndicator>
                          <StepperTitle>
                            {t("commercial_users.steps.contact")}
                          </StepperTitle>
                        </StepperTrigger>
                      </StepperItem>
                    </StepperNav>
                    <StepperContent value={1}>
                      <StepperPanel>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Controller
                            name="document_type"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.document_type_label")}
                                </FieldLabel>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger
                                    id={field.name}
                                    className="w-full"
                                    aria-invalid={fieldState.invalid}
                                  >
                                    <SelectValue placeholder={t("common.select")} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {documentTypes.map((v) => (
                                      <SelectItem key={v} value={v}>
                                        {v}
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

                          <Controller
                            name="document"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.document_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.document_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />

                          <Controller
                            name="name"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field
                                data-invalid={fieldState.invalid}
                                className="md:col-span-2"
                              >
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.name_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.name_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />

                          <Controller
                            name="commercial_name"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field
                                data-invalid={fieldState.invalid}
                                className="md:col-span-2"
                              >
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.commercial_name_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.optional")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />

                          <Controller
                            name="person_type"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.person_type_label")}
                                </FieldLabel>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger
                                    id={field.name}
                                    className="w-full"
                                    aria-invalid={fieldState.invalid}
                                  >
                                    <SelectValue placeholder={t("common.select")} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {personTypes.map((v) => (
                                      <SelectItem key={v} value={v}>
                                        {v}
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

                          <Controller
                            name="business_partner_type"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.business_partner_type_label")}
                                </FieldLabel>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger
                                    id={field.name}
                                    className="w-full"
                                    aria-invalid={fieldState.invalid}
                                  >
                                    <SelectValue placeholder={t("common.select")} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {businessPartnerTypes.map((v) => (
                                      <SelectItem key={v} value={v}>
                                        {v}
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

                          <Controller
                            name="sector"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.sector_label")}
                                </FieldLabel>
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger
                                    id={field.name}
                                    className="w-full"
                                    aria-invalid={fieldState.invalid}
                                  >
                                    <SelectValue placeholder={t("common.select")} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {sectors.map((v) => (
                                      <SelectItem key={v} value={v}>
                                        {v}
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

                          <Controller
                            name="ciiu"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.ciiu_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.ciiu_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                        </div>
                      </StepperPanel>
                    </StepperContent>

                    <StepperContent value={2}>
                      <StepperPanel>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Controller
                            name="address"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field
                                data-invalid={fieldState.invalid}
                                className="md:col-span-2"
                              >
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.address_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.address_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="city"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.city_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.city_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="state"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.state_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.state_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="country"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.country_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.country_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="zip_code"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.zip_code_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.optional")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="phone"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.phone_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.phone_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="phone2"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.phone2_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder={t("commercial_users.form.optional")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="email"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field
                                data-invalid={fieldState.invalid}
                                className="md:col-span-2"
                              >
                                <FieldLabel htmlFor={field.name}>
                                  {t("commercial_users.form.email_label")}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  type="email"
                                  placeholder={t("commercial_users.form.email_placeholder")}
                                  aria-invalid={fieldState.invalid}
                                  {...field}
                                  value={field.value ?? ""}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                        </div>
                      </StepperPanel>
                    </StepperContent>
                  </Stepper>

                  <DialogFooter className="gap-2">
                    {currentStep > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCurrentStep((s) => s - 1)}
                      >
                        {t("common.previous")}
                      </Button>
                    )}
                    {currentStep < 2 && (
                      <Button
                        type="button"
                        onClick={() => {
                          const s1 = commercialUserStep1Schema.safeParse(
                            form.getValues(),
                          );
                          if (!s1.success) {
                            form.trigger();
                            return;
                          }
                          setCurrentStep(2);
                        }}
                      >
                        {t("common.next")}
                      </Button>
                    )}
                    {currentStep === 2 && (
                      <Button type="submit" disabled={isMutating}>
                        {selected
                          ? t("common.save_changes")
                          : t("common.create")}
                      </Button>
                    )}
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            <SiigoImportDialog />
          </PermissionGuard>
        }
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) => {
            handleGenericFilterChange("page", page, setFiltersData);
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange("perPage", pageSize, setFiltersData);
          },
        }}
        onSearchChange={(value) => {
          handleGenericFilterChange("search", value, setFiltersData);
        }}
        showConfirmOnDelete={true}
        searchPlaceholder={t("commercial_users.search_placeholder")}
      />
    </LayoutPage>
  );
}
