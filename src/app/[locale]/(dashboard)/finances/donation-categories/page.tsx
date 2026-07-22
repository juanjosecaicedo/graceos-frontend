"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { ColorDot } from "@/components/ui/color-dot";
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
import Link from "next/link";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useDonationCategories } from "@/modules/donation-categories/hooks/useDonationCategoriesQueries";
import { useDonationCategoriesMutations } from "@/modules/donation-categories/hooks/useDonationCategoriesMutations";
import type { Filters, DonationCategoryResource } from "@/modules/donation-categories/types";

const donationCategorySchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  description: z.string().optional(),
  color: z.string().min(1, "El color es requerido"),
})

type DonationCategoryFormData = z.infer<typeof donationCategorySchema>

function DonationCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<DonationCategoryResource | null>(null)
  const [filters, setFilters] = useState<Filters>({ page: 1, perPage: 10 })
  const [searchTerm, setSearchTerm] = useState("")
  const permissions = usePermissions()
  const can_edit = permissions.hasPermission("edit_donation_categories")
  const can_delete = permissions.hasPermission("delete_donation_categories")
  const { setBreadcrumbs } = useBreadcrumbs()

  const { data, isLoading } = useDonationCategories({
    ...filters,
    ...(searchTerm && { search: searchTerm }),
  })

  const { create, update, destroy, isLoading: isMutating } = useDonationCategoriesMutations()

  const categories = data?.data ?? []
  const meta = data?.meta

  const form = useForm<DonationCategoryFormData>({
    resolver: zodResolver(donationCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3B82F6",
    },
  })

  const columns: ColumnDef<DonationCategoryResource>[] = [
    {
      accessorKey: "attributes.name",
      header: "Nombre",
      cell: ({ row }) => {
        const { name, color } = row.original.attributes
        return (
          <div className="flex items-center gap-2">
            <ColorDot color={color} />
            <span className="font-medium">{name}</span>
          </div>
        )
      }
    },
    {
      accessorKey: "attributes.description",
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

  const tableFilters: DataTableFilter[] = []

  const handleEdit = (category: DonationCategoryResource) => {
    setSelectedCategory(category)
    form.reset({
      name: category.attributes.name,
      description: category.attributes.description || "",
      color: category.attributes.color,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    destroy.mutate(id)
  }

  const onSubmit = (formData: DonationCategoryFormData) => {
    const payload = {
      name: formData.name,
      description: formData.description,
      color: formData.color,
    }

    if (!selectedCategory) {
      create.mutate(payload, {
        onSuccess: () => {
          setIsDialogOpen(false)
          form.reset()
        },
      })
    } else {
      update.mutate(
        { id: selectedCategory.id, ...payload },
        {
          onSuccess: () => {
            setIsDialogOpen(false)
            setSelectedCategory(null)
            form.reset()
          },
        }
      )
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
      searchKey="attributes.name"
      searchPlaceholder="Buscar por nombre..."
      onSearchChange={setSearchTerm}
      filters={tableFilters}
      loading={isLoading || isMutating}
      onEdit={can_edit ? handleEdit : undefined}
      onDelete={can_delete ? handleDelete : undefined}
      onRefresh={() => setFilters((prev) => ({ ...prev }))}
      pagination={{
        page: meta?.current_page ?? 1,
        pageSize: meta?.per_page ?? 10,
        total: meta?.total ?? 0,
        onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
        onPageSizeChange: (perPage) => setFilters((prev) => ({ ...prev, perPage })),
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
                    <Button
                      type="submit"
                      className="ml-2"
                      disabled={form.formState.isSubmitting || create.isPending || update.isPending}
                    >
                      {form.formState.isSubmitting || create.isPending || update.isPending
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
