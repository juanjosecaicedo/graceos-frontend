"use client"

import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';

import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form"
import {
  CommercialUserFormData,
  commercialUserSchema,
  commercialUserStep1Schema,
  commercialUserStep2Schema
} from "@/modules/commercial-users/validations/commercial-users";
import { DataTable } from "@/components/data-table";
import { useMemo, useState } from "react";
import { CommercialUser, Filters } from "@/modules/commercial-users/types/commercial-users";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { SquarePenIcon, Trash2Icon, ShoppingBagIcon } from "lucide-react";
import { useCommercialUsersQuery } from "@/modules/commercial-users/hooks/useCommercialUsersQueries";
import { useCommercialUsersMutations } from "@/modules/commercial-users/hooks/useCommercialUsersMutations";
import { SiigoImportDialog } from "@/modules/commercial-users/components/siigo-import-dialog";
import { SiigoSyncButton } from "@/modules/commercial-users/components/siigo-sync-button";
import { AlertConfirm } from "@/components/alert-confirm";
import { handleGenericFilterChange } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { es } from 'date-fns/locale';

const documentTypes = ["NIT", "Cédula de ciudadanía", "Cédula de extranjería", "Pasaporte", "Otro"] as const
const personTypes = ["Persona natural", "Persona jurídica"] as const
const businessPartnerTypes = ["Proveedor", "Cliente", "Proveedor y Cliente"] as const
const sectors = ["Comercial", "Industrial", "Servicios", "Otro"] as const

export default function CommercialUsers() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [selected, setSelected] = useState<CommercialUser | null>(null)
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(PERMISSIONS.COMMERCIAL_USERS.EDIT)
  const canDelete = hasPermission(PERMISSIONS.COMMERCIAL_USERS.DELETE)

  const form = useForm<CommercialUserFormData>({
    resolver: zodResolver(commercialUserSchema),
    defaultValues: {}
  })
  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading } = useCommercialUsersQuery(filtersData)
  const rows = useMemo(() => data?.data || [], [data])

  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [rows])

  const { create, update, destroy, isLoading: isMutating } = useCommercialUsersMutations()

  const onSubmit = (values: CommercialUserFormData) => {
    if (selected) {
      update.mutate({ id: selected.id, ...values })
    } else {
      create.mutate(values)
    }
    setIsDialogOpen(false)
    setSelected(null)
    setCurrentStep(1)
    form.reset({})
  }

  const columns: ColumnDef<CommercialUser>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
    },
    {
      accessorKey: "commercialName",
      header: "Nombre comercial",
    },
    {
      accessorKey: 'documentType',
      header: 'Tipo de documento',
    },
    {
      accessorKey: "document",
      header: "Documento",
    },
    {
      accessorKey: "sector",
      header: "Sector",
    },
    {
      accessorKey: "personType",
      header: "Tipo de persona",
    },
    {
      accessorKey: "businessPartnerType",
      header: "Tipo",
    },
    {
      accessorKey: "phone",
      header: "Teléfonos",
      cell: ({ row }) => {
        return (
          <>
            {row.original.phone} {row.original.phone2 && <span>({row.original.phone2})</span>}
          </>
        )
      }
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { createdAt, updatedAt } = row.original;
        return (
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground text-nowrap">Creado: {createdAt}</span>
            <span className="text-sm text-muted-foreground text-nowrap">
              Actualizado: {formatDistanceToNow(new Date(updatedAt), {
                addSuffix: true,
                locale: es,
              })}
            </span>
          </div>
        );
      }
    },
    {
      id: "siigo",
      header: "Siigo",
      cell: ({ row }) => <SiigoSyncButton user={row.original} />,
    },
  ]

  const handleEdit = (item: CommercialUser) => {
    setSelected(item)
    form.reset({
      documentType: item.documentType,
      document: item.document,
      name: item.name,
      commercialName: item.commercialName || '',
      personType: item.personType,
      businessPartnerType: item.businessPartnerType,
      sector: item.sector,
      ciiu: item.ciiu || '',
      address: item.address || '',
      city: item.city || '',
      state: item.state || '',
      country: item.country || '',
      zipCode: item.zipCode || '',
      phone: item.phone || '',
      phone2: item.phone2 || '',
      email: item.email || '',
    })
    setCurrentStep(1)
    setIsDialogOpen(true)
  }
  const handleDelete = (id: string | number) => {
    destroy.mutate(id)
  }

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMERCIAL_USERS.VIEW}
      breadcrumbs={[
        { label: "Usuario Comercial" },
      ]}
      title={"Usuario Comercial"}
      description="Gestión de usuarios comerciales de la iglesia"
    >
      <DataTable
        columns={columns}
        data={rows}
        loading={isLoading}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.COMMERCIAL_USERS.CREATE]}>
            <Dialog open={isDialogOpen} onOpenChange={(v) => {
              setIsDialogOpen(v);
              if (!v) {
                setSelected(null);
                setCurrentStep(1);
                form.reset({})
              }
            }}>
              <DialogTrigger asChild>
                <Button className=""><ShoppingBagIcon />Nuevo Usuario Comercial</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[640px]">
                <DialogHeader>
                  <DialogTitle>{selected ? 'Editar' : 'Crear'} usuario comercial</DialogTitle>
                  <DialogDescription>
                    Completa los pasos para {selected ? 'actualizar' : 'crear'} el usuario comercial.
                  </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                      {/**
                       * IMPORTANTE: Nuestro componente Stepper requiere que cada bloque de contenido
                       * esté envuelto en <StepperContent value={N}> para el paso correspondiente.
                       * Si no se pasa "value", no renderiza nada (comportamiento del componente).
                       */}
                      <StepperContent value={1}>
                        <StepperPanel>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField name="documentType" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Tipo de documento</label>
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <FormControl>
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Seleccione" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {documentTypes.map((v) => (<SelectItem key={v} value={v}>{v}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="document" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Documento</label>
                                <FormControl>
                                  <Input
                                    placeholder="N° documento"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="name" control={form.control} render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <label className="text-sm">Nombre</label>
                                <FormControl>
                                  <Input
                                    placeholder="Razón social / Nombre"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="commercialName" control={form.control} render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <label className="text-sm">Nombre comercial</label>
                                <FormControl>
                                  <Input
                                    placeholder="Opcional"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="personType" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Tipo de persona</label>
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <FormControl>
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Seleccione" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {personTypes.map((v) => (<SelectItem key={v} value={v}>{v}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="businessPartnerType" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Tipo socio</label>
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <FormControl>
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Seleccione" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {businessPartnerTypes.map((v) => (<SelectItem key={v} value={v}>{v}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="sector" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Sector</label>
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <FormControl>
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Seleccione" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {sectors.map((v) => (<SelectItem key={v} value={v}>{v}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField name="ciiu" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">CIIU</label>
                                <FormControl>
                                  <Input
                                    placeholder="Código CIIU (opcional)"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                          </div>
                        </StepperPanel>
                      </StepperContent>

                      <StepperContent value={2}>
                        <StepperPanel>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField name="address" control={form.control} render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <label className="text-sm">Dirección</label>
                                <FormControl>
                                  <Input
                                    placeholder="Dirección"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="city" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Ciudad</label>
                                <FormControl>
                                  <Input
                                    placeholder="Ciudad"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="state" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Estado/Departamento</label>
                                <FormControl>
                                  <Input
                                    placeholder="Estado/Departamento"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="country" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">País</label>
                                <FormControl>
                                  <Input
                                    placeholder="País"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="zipCode" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Código postal</label>
                                <FormControl>
                                  <Input
                                    placeholder="Opcional"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="phone" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Teléfono</label>
                                <FormControl>
                                  <Input
                                    placeholder="Teléfono"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="phone2" control={form.control} render={({ field }) => (
                              <FormItem>
                                <label className="text-sm">Teléfono 2</label>
                                <FormControl>
                                  <Input
                                    placeholder="Opcional"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                            <FormField name="email" control={form.control} render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <label className="text-sm">Email</label>
                                <FormControl>
                                  <Input
                                    type="email"
                                    placeholder="correo@dominio.com"
                                    {...field}
                                    value={field.value ?? ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />
                          </div>
                        </StepperPanel>
                      </StepperContent>
                    </Stepper>

                    <DialogFooter className="gap-2">
                      {currentStep > 1 && (
                        <Button type="button" variant="outline"
                          onClick={() => setCurrentStep((s) => s - 1)}>Atrás</Button>
                      )}
                      {currentStep < 2 && (
                        <Button
                          type="button"
                          onClick={() => {
                            const s1 = commercialUserStep1Schema.safeParse(form.getValues())
                            if (!s1.success) {
                              // forzar validación
                              form.trigger()
                              return
                            }
                            setCurrentStep(2)
                          }}
                        >Siguiente</Button>
                      )}
                      {currentStep === 2 && (
                        <Button type="submit" disabled={isMutating}>{selected ? 'Guardar cambios' : 'Crear'}</Button>
                      )}
                    </DialogFooter>
                  </form>
                </Form>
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
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        onSearchChange={(value) => {
          handleGenericFilterChange('search', value, setFiltersData)
        }}
        showConfirmOnDelete={true}
        searchPlaceholder="Buscar nombre..."
      />
    </LayoutPage>
  )
}