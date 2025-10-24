'use client'

import {PERMISSIONS} from "@/lib/permissions";
import {LayoutPage} from "@/app/(dashboard)/layoutPage";
import {ColumnDef} from "@tanstack/react-table";
import {District} from "@/types/districts";
import {Badge} from "@/components/ui/badge";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import {DataTable} from "@/components/data-table";
import {useDistricts} from "@/hooks/queries/useDistricts";
import {useMemo, useState} from "react";
import {Filters} from "@/types/districts";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {useForm} from "react-hook-form";
import {DistrictsFormData, districtsSchema} from "@/lib/zod-validations/districts";
import {zodResolver} from "@hookform/resolvers/zod";
import {Textarea} from "@/components/ui/textarea";
import {useDistrictsMutations} from "@/hooks/mutations/useDistrictsMutations";
import {AssignChurchesDialog} from "@/components/districts/AssignChurchesDialog";

export default function DistrictsPage() {

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.DISTRICTS.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.DISTRICTS.DELETE)


  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null)

  const form = useForm<DistrictsFormData>({
    resolver: zodResolver(districtsSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  })

  const {create, update, destroy, isLoading: mutationLoading} = useDistrictsMutations()
  const handleEdit = async (district: District) => {
    setSelectedDistrict(district)
    setIsDialogOpen(true)
    form.reset({
      name: district.name,
      description: district.description || '',
    })
  }
  const handleDelete = async (id: number | string) => {
    try {
      await destroy.mutateAsync(id)
    } catch (e) {
      console.error(e)
    }
  }

  // Assign churches dialog state
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [assignDistrict, setAssignDistrict] = useState<District | null>(null)

  const {data: districtsData, isLoading} = useDistricts(filtersData)
  const districts = useMemo(() => districtsData?.data || [], [districtsData])

  const columns: ColumnDef<District>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
    },
    {
      accessorKey: "description",
      header: "Descripción",
      cell: ({row}) => {
        const {description} = row.original
        return (
          <div>{description}</div>
        )
      }
    },
    {
      accessorKey: "church",
      header: "Iglesias asignadas",
      cell: ({row}) => {
        const district = row.original
        const {assignedChurches} = district

        return (
          <div className="flex flex-wrap gap-2 items-center">
            {assignedChurches?.map((church, key) => (
              <Badge
                key={key}
                variant="secondary"
                className="text-nowrap"
              >
                {church.name}
              </Badge>
            ))}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    setAssignDistrict(district)
                    setIsAssignDialogOpen(true)
                  }}
                  disabled={!canEdit}
                >
                  <Plus/>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Asignar iglesias</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )
      }
    },
  ]


  const resetForm = () => {
    form.reset({
      name: '',
      description: '',
    })
  }

  const handleSubmit = async (data: DistrictsFormData) => {
    try {
      if (selectedDistrict) {
        await update.mutateAsync({
          id: selectedDistrict.id,
          ...data
        })

      } else {
        await create.mutateAsync(data)
      }
      form.reset()
      setIsDialogOpen(false)
      setSelectedDistrict(null)
    } catch (e) {
      console.error(e)
    }
  }

  const loading = mutationLoading || isLoading
  return (
    <LayoutPage
      permission_view={PERMISSIONS.DISTRICTS.VIEW}
      breadcrumbs={[
        {label: "Dístritos"},
      ]}
      title="Distritos"
      description="Gestión districtos de las iglesias"
    >
      <DataTable
        columns={columns}
        data={districts}
        searchPlaceholder="Buscar nombre..."
        onSearchChange={(value) => {
          setFiltersData(prev => ({
            ...prev,
            search: value,
            page: 1,
          }))
        }}
        filters={[]}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DISTRICTS.CREATE]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedDistrict(null)
                    resetForm()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4"/>
                  Nuevo Distrito
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedDistrict ? "Editar Distrito" : "Crear Nuevo Distrito"}</DialogTitle>
                  <DialogDescription>
                    {selectedDistrict
                      ? "Actualiza los datos del Distrito seleccionado."
                      : "Ingresa los datos del nuevo Distrito del sistema."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Nombre</FormLabel>
                          <FormControl>
                            <Input placeholder="Distrito A" {...field} />
                          </FormControl>
                          <FormDescription>
                            Nombre del distrito.
                          </FormDescription>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Descripción</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Descripción"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            (opcional) Agrega una descripción detallada del distrito.
                          </FormDescription>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? "Guardando..."
                          : selectedDistrict
                            ? "Actualizar Distrito"
                            : "Crear Distrito"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
      />

      <AssignChurchesDialog
        open={isAssignDialogOpen}
        onOpenChange={setIsAssignDialogOpen}
        district={assignDistrict ? { id: Number(assignDistrict.id), name: assignDistrict.name } : null}
        defaultSelectedChurchIds={assignDistrict?.assignedChurches?.map(c => c.id) || []}
      />

    </LayoutPage>
  )
}