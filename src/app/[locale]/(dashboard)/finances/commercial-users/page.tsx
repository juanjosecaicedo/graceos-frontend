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
      header: "Nombre",
    },
    {
      id: "commercial_name",
      accessorFn: (row) => row.attributes.commercial_name,
      header: "Nombre comercial",
    },
    {
      id: "document_type",
      accessorFn: (row) => row.attributes.document_type,
      header: "Tipo de documento",
    },
    {
      id: "document",
      accessorFn: (row) => row.attributes.document,
      header: "Documento",
    },
    {
      id: "sector",
      accessorFn: (row) => row.attributes.sector,
      header: "Sector",
    },
    {
      id: "person_type",
      accessorFn: (row) => row.attributes.person_type,
      header: "Tipo de persona",
    },
    {
      id: "business_partner_type",
      accessorFn: (row) => row.attributes.business_partner_type,
      header: "Tipo",
    },
    {
      id: "phones",
      header: "Teléfonos",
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
      header: "Email",
      cell: ({ row }) =>
        row.original.attributes.contact_information?.data?.attributes.email,
    },
    {
      id: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground text-nowrap">
              Creado: {created_at}
            </span>
            <span className="text-sm text-muted-foreground text-nowrap">
              Actualizado: {updated_at}
            </span>
          </div>
        );
      },
    },
    /*{
      id: "siigo",
      header: "Siigo",
      cell: ({ row }) => <SiigoSyncButton user={row.original} />,
    },*/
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
      breadcrumbs={[{ label: "Usuario Comercial" }]}
      title={"Usuario Comercial"}
      description="Gestión de usuarios comerciales de la iglesia"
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
                <Button className="">
                  <ShoppingBagIcon />
                  Nuevo Usuario Comercial
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[640px]">
                <DialogHeader>
                  <DialogTitle>
                    {selected ? "Editar" : "Crear"} usuario comercial
                  </DialogTitle>
                  <DialogDescription>
                    Completa los pasos para {selected ? "actualizar" : "crear"}{" "}
                    el usuario comercial.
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
                          <StepperTitle>Datos generales</StepperTitle>
                        </StepperTrigger>
                      </StepperItem>
                      <StepperItem step={2}>
                        <StepperTrigger>
                          <StepperIndicator>2</StepperIndicator>
                          <StepperTitle>Contacto</StepperTitle>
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
                                  Tipo de documento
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
                                    <SelectValue placeholder="Seleccione" />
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
                                  Documento
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="N° documento"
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
                                  Nombre
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Razón social / Nombre"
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
                                  Nombre comercial
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Opcional"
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
                                  Tipo de persona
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
                                    <SelectValue placeholder="Seleccione" />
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
                                  Tipo socio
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
                                    <SelectValue placeholder="Seleccione" />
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
                                  Sector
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
                                    <SelectValue placeholder="Seleccione" />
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
                                  CIIU
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Código CIIU (opcional)"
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
                                  Dirección
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Dirección"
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
                                  Ciudad
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Ciudad"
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
                                  Estado/Departamento
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Estado/Departamento"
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
                                  País
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="País"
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
                                  Código postal
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Opcional"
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
                                  Teléfono
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Teléfono"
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
                                  Teléfono 2
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  placeholder="Opcional"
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
                                  Email
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  type="email"
                                  placeholder="correo@dominio.com"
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
                        Atrás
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
                        Siguiente
                      </Button>
                    )}
                    {currentStep === 2 && (
                      <Button type="submit" disabled={isMutating}>
                        {selected ? "Guardar cambios" : "Crear"}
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
        searchPlaceholder="Buscar nombre..."
      />
    </LayoutPage>
  );
}
