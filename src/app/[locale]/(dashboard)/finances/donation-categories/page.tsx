"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { IncomeCategoryFormData, incomeCategorySchema } from "@/modules/incomes/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { Textarea } from "@/components/ui/textarea";
import { VisibleSwitchField } from "@/components/forms/VisibleSwitchField";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_COLOR } from "@/lib/utils";
import Link from "next/link";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import ChurchField from "@/components/forms/ChurchField";

interface Category {
  id: number
  name: string
  description: string
  visible: boolean
  color: string,
  createdAt: string
  updatedAt: string
}

function DonationCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterVisible, setFilterVisible] = useState("true")
  const [donationCategories, setDonationCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalDonation, setTotalDonation] = useState(0)
  const [selectedDonationCategory, setSelectedDonationCategory] = useState<Category | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_donation_categories')
  const canDelete = permissions.hasPermission('delete_donation_categories')
  const { setBreadcrumbs } = useBreadcrumbs()

  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre',
      cell: ({ row }) => {
        const { color, name } = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{
              backgroundColor: color
            }}></span>
            <span className="font-medium">{name}</span>
          </div>
        )
      }
    },
    {
      accessorKey: 'description',
      header: 'Descripción',
      cell: ({ row }) => {
        const { description } = row.original
        return (
          <span className="text-sm text-muted-foreground">
            {description || "Sin descripción"}
          </span>
        )
      }
    },
    {
      accessorKey: 'visible',
      header: 'Visible',
      cell: ({ row }) => {
        const { visible } = row.original
        return (
          <Badge variant={visible ? "default" : "destructive"}>
            {visible ? "Si" : "No"}
          </Badge>
        )
      }
    },
    {
      accessorKey: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { createdAt, updatedAt } = row.original
        return (
          <div className="text-xs text-muted-foreground">
            <div>Creado: {new Date(createdAt).toLocaleDateString()}</div>
            <div>Actualizado: {new Date(updatedAt).toLocaleDateString()}</div>
          </div>
        )
      }
    }
  ]

  const filters: DataTableFilter[] = [
    {
      key: "visible",
      label: "Visible",
      options: [
        { value: "all", label: "Todos" },
        { value: "true", label: "Si" },
        { value: "false", label: "No" }
      ],
      value: filterVisible,
      onChange: (value) => setFilterVisible(value)
    }
  ]

  const { toast } = useToast()
  const form = useForm({
    resolver: zodResolver(incomeCategorySchema),
    defaultValues: {
      name: "",
      visible: true,
      description: "",
      color: "#3B82F6",
    },
  })

  const fetchDonationCategories = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: "10",
        ...(searchTerm && { search: searchTerm }),
        ...(filterVisible !== "all" && { visible: filterVisible }),
      })
      const response = await fetch(`/api/finances/donations/categories?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('Error al obtener las categorias de ingresos')
      }

      const { data, total, perPage, page } = await response.json()

      setDonationCategories(data || [])
      setTotalDonation(total)
      setPageSize(perPage)
      setCurrentPage(page)
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category: Category) => {
    setSelectedDonationCategory(category)
    form.reset({
      name: category.name || "",
      visible: category.visible || true,
      description: category.description || "",
      color: category.color || DEFAULT_COLOR,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number | string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/finances/donations/categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('Error al eliminar la categoria de ingreso')
      }

      toast({
        title: "Categoria eliminada",
        description: "La categoria de ingreso ha sido eliminada correctamente.",
        variant: "default",
      })
      await fetchDonationCategories()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al eliminar la categoria",
        variant: "destructive",
      })

    } finally {
      setLoading(false)

    }
  }

  const onSubmit = async (data: IncomeCategoryFormData) => {
    try {
      if (!selectedDonationCategory) {
        // TODO Create new income category
        const response = await fetch('/api/finances/donations/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          throw new Error('Error al crear la categoria')
        }

        await fetchDonationCategories()
        form.reset()

      } else {
        //TODO: Implement update logic
        const response = await fetch(`/api/finances/donations/categories/${selectedDonationCategory.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar la categoria')
        }

        await fetchDonationCategories()
        form.reset()
      }
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedDonationCategory(null)
    }
  }
  useEffect(() => {
    fetchDonationCategories()
  }, [currentPage, pageSize, searchTerm, filterVisible]);

  useEffect(() => {
    setBreadcrumbs([
      { label: 'Finanzas', href: "/finances?tab=donations" },
      { label: "Categoria de Campañas" },
    ])
  }, []);

  return (
    <DataTable
      columns={columns}
      data={donationCategories}
      searchKey="donor"
      searchPlaceholder="Buscar por donante..."
      filters={filters}
      loading={loading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={fetchDonationCategories}
      pagination={{
        page: currentPage,
        pageSize: pageSize,
        total: totalDonation,
        onPageChange: setCurrentPage,
        onPageSizeChange: (pageSize) => setPageSize(pageSize),
      }}
      toolbar={
        <PermissionGuard permissions={["create_donation_categories"]}>
          <Button variant="link" asChild>
            <Link href="/finances?tab=donations">Volver atrás</Link>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setSelectedDonationCategory(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Categoria de Campaña
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedDonationCategory ? "Editar Categoria de Campaña" : "Crear Nueva Categoria Campaña"}</DialogTitle>
                <DialogDescription>
                  {selectedDonationCategory
                    ? "Actualiza los datos de la categoria seleccionado."
                    : "Ingresa los datos de la nueva categoria."}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de Categoria</FormLabel>
                          <FormControl>
                            <Input placeholder="Construcion" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2 mt-2">
                    <ColorSelectField control={form.control} name="color" label="Color de Categoria" />
                  </div>
                  <div className="space-y-2 mt-2">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descripción</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Descripción de la categoria" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2 mt-2">
                    <VisibleSwitchField control={form.control} name="visible" label="Visible" />
                  </div>
                  <div className="space-y-2 mt-2">
                    <ChurchField form={form} name="churchId" label="Iglesia" />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedDonationCategory
                          ? "Actualizar Categoria"
                          : "Crear Categoria"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron ingresos."
      showConfirmOnDelete={true}
    />
  )
}


export default function DonationCategoriesPage() {
  return (
    <ProtectedRoute requiredPermissions={['view_donation_categories']}>
      <DonationCategoriesContent />
    </ProtectedRoute>
  )
}