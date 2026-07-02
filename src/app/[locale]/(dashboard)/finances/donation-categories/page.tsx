"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";

const donationCategorySchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: z.string().min(1, "El color es requerido"),
})

type DonationCategoryFormData = z.infer<typeof donationCategorySchema>

interface CategoryAttributes {
  name: string
  description: string
  color: string
  created_at: string
  updated_at: string
}

interface CategoryResource {
  id: string
  type: string
  attributes: CategoryAttributes
}

interface CategoriesResponse {
  data: CategoryResource[]
  meta?: { total?: number; current_page?: number; per_page?: number }
}

function DonationCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [current_page, setCurrentPage] = useState(1)
  const [per_page, setPerPage] = useState(10)
  const [selectedCategory, setSelectedCategory] = useState<CategoryResource | null>(null)
  const queryClient = useQueryClient()
  const permissions = usePermissions()
  const can_edit = permissions.hasPermission("edit_donation_categories")
  const can_delete = permissions.hasPermission("delete_donation_categories")
  const { setBreadcrumbs } = useBreadcrumbs()

  const columns: ColumnDef<CategoryResource>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({ row }) => {
        const { name, color } = row.original.attributes
        return (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="font-medium">{name}</span>
          </div>
        )
      }
    },
    {
      accessorKey: "description",
      header: "Descripción",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.attributes.description || "Sin descripción"}
        </span>
      )
    },
    {
      accessorKey: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes
        return (
          <div className="text-xs text-muted-foreground">
            <div>Creado: {created_at}</div>
            <div>Actualizado: {updated_at}</div>
          </div>
        )
      }
    }
  ]

  const { toast } = useToast()
  const form = useForm<DonationCategoryFormData>({
    resolver: zodResolver(donationCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3B82F6",
    },
  })

  const fetchCategories = async (): Promise<CategoriesResponse> => {
    const params = new URLSearchParams({
      page: current_page.toString(),
      per_page: per_page.toString(),
      ...(searchTerm && { search: searchTerm }),
    })
    const response = await fetch(`/api/finances/donations/categories?${params}`)
    if (!response.ok) throw new Error("Error al obtener las categorías")
    return response.json()
  }

  const { data, isFetching: loading, error: fetchError, refetch } = useQuery({
    queryKey: ["donation-categories", current_page, per_page, searchTerm],
    queryFn: fetchCategories,
  })

  useEffect(() => {
    if (fetchError) {
      toast({
        title: "Error",
        description: fetchError instanceof Error ? fetchError.message : "Error al obtener las categorías",
        variant: "destructive",
      })
    }
  }, [fetchError, toast])

  const categories = data?.data ?? []
  const total = data?.meta?.total ?? 0

  const handleEdit = (category: CategoryResource) => {
    setSelectedCategory(category)
    form.reset({
      name: category.attributes.name,
      description: category.attributes.description || "",
      color: category.attributes.color,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number | string) => {
    try {
      const response = await fetch(`/api/finances/donations/categories/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const err = await response.json()
        throw new Error(err?.message || "Error al eliminar la categoría")
      }
      toast({ title: "Categoría eliminada", description: "La categoría ha sido eliminada correctamente." })
      await queryClient.invalidateQueries({ queryKey: ["donation-categories"] })
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al eliminar la categoría",
        variant: "destructive",
      })
    }
  }

  const onSubmit = async (data: DonationCategoryFormData) => {
    try {
      const payload = {
        name: data.name,
        description: data.description,
        color: data.color,
      }

      if (!selectedCategory) {
        const response = await fetch("/api/finances/donations/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err?.message || "Error al crear la categoría")
        }
      } else {
        const response = await fetch(`/api/finances/donations/categories/${selectedCategory.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err?.message || "Error al actualizar la categoría")
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["donation-categories"] })
      form.reset()
      toast({
        title: selectedCategory ? "Categoría actualizada" : "Categoría creada",
        description: selectedCategory
          ? "La categoría ha sido actualizada correctamente."
          : "La categoría ha sido creada correctamente.",
      })
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedCategory(null)
    }
  }

  useEffect(() => {
    setBreadcrumbs([
      { label: "Finanzas", href: "/finances?tab=donations" },
      { label: "Categorías de Campañas" },
    ])
  }, [setBreadcrumbs])

  return (
    <DataTable
      columns={columns}
      data={categories}
      searchKey="name"
      searchPlaceholder="Buscar por nombre..."
      onSearchChange={setSearchTerm}
      filters={[]}
      loading={loading}
      onEdit={can_edit ? handleEdit : undefined}
      onDelete={can_delete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        page: current_page,
        pageSize: per_page,
        total: total,
        onPageChange: setCurrentPage,
        onPageSizeChange: (size) => setPerPage(size),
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
                  setSelectedCategory(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Nueva Categoría
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedCategory ? "Editar Categoría" : "Crear Nueva Categoría"}
                </DialogTitle>
                <DialogDescription>
                  {selectedCategory
                    ? "Actualiza los datos de la categoría seleccionada."
                    : "Ingresa los datos de la nueva categoría."}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="space-y-4 mt-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de la Categoría</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: Emergencias" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <ColorSelectField control={form.control} name="color" label="Color" />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descripción</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Descripción de la categoría" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="mt-4">
                    <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedCategory
                          ? "Actualizar"
                          : "Crear Categoría"}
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
      emptyMessage="No se encontraron categorías."
      showConfirmOnDelete={true}
    />
  )
}

export default function DonationCategoriesPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_donation_categories"]}>
      <DonationCategoriesContent />
    </ProtectedRoute>
  )
}
