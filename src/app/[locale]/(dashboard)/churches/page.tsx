'use client'

import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
import { Plus, MapPin, SettingsIcon } from "lucide-react";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useMemo, useState } from "react";
import { Filters, ChurchResource } from "@/modules/churches/types";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useForm } from "react-hook-form";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import { CreateData } from "@/modules/churches/types";
import DistrictField from "@/components/forms/DistrictField";
import DateField from "@/components/forms/DateField";
import DialogConfig from "@/modules/churches/components/DialogConfig";
import { useRouter } from "next/navigation";
import MemberComboboxField from "@/components/Member";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import ChurchField from "@/components/forms/ChurchField";
import { DEFAULT_COLOR } from "@/lib/utils";

type ChurchFormData = Omit<CreateData, 'id'>

const TYPE_LABELS: Record<string, string> = {
  church: 'Iglesia',
  child_church: 'Iglesia Hija',
  cell: 'Célula',
  preaching_point: 'Punto de predicación',
  mission_field: 'Campo misionero',
}

const STATUS_LABELS: Record<string, string> = {
  active: 'Activa',
  development: 'En Desarrollo',
  inactive: 'Inactiva',
  closed: 'Cerrada',
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  active: 'default',
  development: 'secondary',
  inactive: 'destructive',
  closed: 'outline',
}

export default function ChurchesPage() {
  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedChurch, setSelectedChurch] = useState<ChurchResource | null>(null)
  const [showDialogConfig, setShowDialogConfig] = useState(false)
  const [churchDialog, setChurchDialog] = useState<ChurchResource | null>(null)

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.CHURCHES.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.CHURCHES.DELETE)
  const router = useRouter();

  const form = useForm<ChurchFormData>({
    defaultValues: {
      name: '',
      type: 'church',
      city: '',
      address: '',
      state: '',
      email: '',
      foundation_date: '',
      status: 'active',
      color: DEFAULT_COLOR,
      district_id: null,
      parent_id: null,
      responsible_id: null,
      assistant_id: null,
    }
  })

  const { create, update, destroy, isLoading: mutationLoading } = useChurchesMutations()

  const { data: churchesData, isLoading } = useChurches(filtersData)
  const churches = useMemo(() => churchesData?.data || [], [churchesData])

  const handleEdit = (church: ChurchResource) => {
    setSelectedChurch(church)
    const { attributes } = church
    form.reset({
      name: attributes.name,
      type: attributes.type,
      city: attributes.city,
      address: attributes.address,
      state: attributes.state,
      email: attributes.email ?? '',
      foundation_date: attributes.foundation_date ?? '',
      status: attributes.status,
      color: attributes.color ?? '',
      district_id: attributes.district_id,
      parent_id: attributes.parent_id,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number | string) => {
    try {
      await destroy.mutateAsync(id)
    } catch (e) {
      console.error(e)
    }
  }

  const resetForm = () => {
    form.reset({
      name: '',
      type: 'church',
      city: '',
      address: '',
      state: '',
      email: '',
      foundation_date: '',
      status: 'active',
      color: '',
      district_id: null,
      parent_id: null,
      responsible_id: null,
      assistant_id: null,
    })
  }

  const handleSubmit = async (data: ChurchFormData) => {
    try {
      if (selectedChurch) {
        await update.mutateAsync({ id: selectedChurch.id, ...data })
      } else {
        await create.mutateAsync(data)
      }
      form.reset()
      setIsDialogOpen(false)
      setSelectedChurch(null)
    } catch (e) {
      console.error(e)
    }
  }

  const columns: ColumnDef<ChurchResource>[] = [
    {
      accessorFn: (row) => row.attributes.name,
      id: "name",
      header: "Nombre",
      cell: ({ row }) => {
        const { name, foundation_date, color } = row.original.attributes
        return (
          <div className="flex items-center gap-2">
            <ColorDot color={color} />
            <div>
              <div className="font-semibold">{name}</div>
              {foundation_date && (
                <div className="text-xs text-muted-foreground">
                  Fundada: {new Date(foundation_date).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        )
      }
    },
    {
      accessorFn: (row) => row.attributes.district?.data?.name,
      id: "district",
      header: "Distrito",
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.attributes.district?.data?.name ?? '-'}
        </Badge>
      )
    },
    {
      accessorFn: (row) => row.attributes.type,
      id: "type",
      header: "Tipo",
      cell: ({ row }) => (
        <Badge variant="outline">
          {TYPE_LABELS[row.original.attributes.type] ?? row.original.attributes.type}
        </Badge>
      )
    },
    {
      accessorFn: (row) => row.attributes.city,
      id: "location",
      header: "Ubicación",
      cell: ({ row }) => {
        const { city, address, state } = row.original.attributes
        return (
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <div>
              <div className="text-sm">{city}</div>
              {address && <div className="text-xs text-muted-foreground">{address}</div>}
              {state && <div className="text-xs text-muted-foreground">{state}</div>}
            </div>
          </div>
        )
      }
    },
    {
      accessorFn: (row) => row.attributes.status,
      id: "status",
      header: "Estado",
      cell: ({ row }) => {
        const status = row.original.attributes.status
        return (
          <Badge variant={STATUS_VARIANTS[status] ?? 'outline'}>
            {STATUS_LABELS[status] ?? status}
          </Badge>
        )
      }
    },
  ]

  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Estado",
      value: (filtersData.status as string) ?? 'all',
      onChange: (value) => setFiltersData(prev => ({
        ...prev,
        status: value === 'all' ? undefined : value,
        page: 1,
      })),
      options: [
        { label: "Todos los estados", value: "all" },
        { label: "Activa", value: "active" },
        { label: "En Desarrollo", value: "development" },
        { label: "Inactiva", value: "inactive" },
        { label: "Cerrada", value: "closed" },
      ]
    },
    {
      key: "type",
      label: "Tipo",
      value: (filtersData.type as string) ?? 'all',
      onChange: (value) => setFiltersData(prev => ({
        ...prev,
        type: value === 'all' ? undefined : value,
        page: 1,
      })),
      options: [
        { label: "Todos los tipos", value: "all" },
        { label: "Iglesia", value: "church" },
        { label: "Iglesia Hija", value: "child_church" },
        { label: "Célula", value: "cell" },
        { label: "Punto de predicación", value: "preaching_point" },
        { label: "Campo misionero", value: "mission_field" },
      ]
    }
  ]

  const loading = mutationLoading || isLoading

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[{ label: "Iglesias y Células" }]}
      title="Iglesias y Células"
      description="Gestiona la red de iglesias hijas y células"
    >
      <DataTable
        columns={columns}
        data={churches}
        filters={filters}
        searchPlaceholder="Buscar por nombre..."
        onSearchChange={(value) => setFiltersData(prev => ({ ...prev, search: value, page: 1 }))}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={() => setFiltersData(prev => ({ ...prev }))}
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
        onRowClick={(item) => router.push(`/churches/${item.id}`)}
        pagination={{
          page: filtersData.page ?? 1,
          pageSize: filtersData.perPage ?? 10,
          total: churchesData?.meta?.total ?? 0,
          onPageChange: (page) => setFiltersData(prev => ({ ...prev, page })),
          onPageSizeChange: (perPage) => setFiltersData(prev => ({ ...prev, perPage, page: 1 })),
        }}
        actions={(row) => (
          <div className="z-10">
            <Button
              variant="ghost"
              type="button"
              size="sm"
              aria-label="Configurar"
              title={`Configurar ${row.attributes.name}`}
              onClick={(e) => {
                e.stopPropagation()
                setShowDialogConfig(true)
                setChurchDialog(row)
              }}
            >
              <SettingsIcon />
            </Button>
          </div>
        )}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.CHURCHES.CREATE]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setSelectedChurch(null)
                  resetForm()
                }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nueva Iglesia/Célula
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedChurch ? "Editar" : "Nueva"} Iglesia/Célula
                  </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nombre *</FormLabel>
                              <FormControl>
                                <Input placeholder="Nombre de la iglesia o célula" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tipo *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value ?? ''}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Seleccionar tipo" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="church">Iglesia</SelectItem>
                                  <SelectItem value="child_church">Iglesia Hija</SelectItem>
                                  <SelectItem value="cell">Célula</SelectItem>
                                  <SelectItem value="preaching_point">Punto de predicación</SelectItem>
                                  <SelectItem value="mission_field">Campo misionero</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dirección *</FormLabel>
                            <FormControl>
                              <Input placeholder="Dirección completa" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Ciudad *</FormLabel>
                              <FormControl>
                                <Input placeholder="Ciudad" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado/Provincia</FormLabel>
                              <FormControl>
                                <Input placeholder="Estado/Provincia" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="correo@iglesia.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <ColorSelectField
                          control={form.control}
                          name="color"
                          label="Color"
                          onColorChange={(color) => {
                            form.setValue("color", color)
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <DateField
                          form={form}
                          name="foundation_date"
                          label="Fecha de Fundación"
                          placeholder="Fecha de Fundación"
                        />
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value ?? ''}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar estado" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="active">Activa</SelectItem>
                                  <SelectItem value="development">En Desarrollo</SelectItem>
                                  <SelectItem value="inactive">Inactiva</SelectItem>
                                  <SelectItem value="closed">Cerrada</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="responsible_id"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Responsable</FormLabel>
                              <MemberComboboxField
                                type='formField'
                                field={field}
                                placeholder="Seleccionar responsable"
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="assistant_id"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Asistente</FormLabel>
                              <MemberComboboxField
                                type='formField'
                                field={field}
                                placeholder="Seleccionar asistente"
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <ChurchField form={form} name="parent_id" label="Iglesia Madre" inChurch={true} />
                      <DistrictField form={form} name="district_id" label="Distrito" />
                    </div>

                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? "Guardando..."
                          : selectedChurch
                            ? "Actualizar Iglesia/Célula"
                            : "Agregar Iglesia/Célula"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
      />

      <DialogConfig
        showDialog={showDialogConfig}
        setShowDialogAction={setShowDialogConfig}
        church={churchDialog}
      />
    </LayoutPage>
  )
}
