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
import { ExpenseCategoryFormData, expenseCategorySchema } from "@/modules/expenses/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { Textarea } from "@/components/ui/textarea";
import { VisibleSwitchField } from "@/components/forms/VisibleSwitchField";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_COLOR } from "@/lib/utils";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import ChurchField from "@/components/forms/ChurchField";

interface ExpenseCategory {
  id: number
  name: string
  description: string
  visible: boolean
  color: string,
  createdAt: string
  updatedAt: string
}

function ExpenseCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterVisible, setFilterVisible] = useState("true")
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalExpenses, setTotalExpenses] = useState(0)
  const [selectedExpenseCategory, setSelectedExpenseCategory] = useState<ExpenseCategory | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_expense_categories')
  const canDelete = permissions.hasPermission('delete_expense_categories')
  const { setBreadcrumbs } = useBreadcrumbs()
  const columns: ColumnDef<ExpenseCategory>[] = [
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
    resolver: zodResolver(expenseCategorySchema),
    defaultValues: {
      name: "",
      visible: true,
      description: "",
      color: "#3B82F6",
    },
  })

  const fetchexpenseCategories = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: "10",
        ...(searchTerm && { search: searchTerm }),
        ...(filterVisible !== "all" && { visible: filterVisible }),
      })
      const response = await fetch(`/api/finances/expenses/categories?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('Error al obtener las categorias de gastos')
      }

      const { data, total, perPage, page } = await response.json()

      setExpenseCategories(data || [])
      setTotalExpenses(total)
      setPageSize(perPage)
      setCurrentPage(page)
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (expenseCategory: ExpenseCategory) => {
    setSelectedExpenseCategory(expenseCategory)
    form.reset({
      name: expenseCategory.name || "",
      visible: expenseCategory.visible || true,
      description: expenseCategory.description || "",
      color: expenseCategory.color || DEFAULT_COLOR,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number | string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/finances/expenses/categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('Error al eliminar la categoria de gastos')
      }

      toast({
        title: "Categoria eliminada",
        description: "La categoria de gasto ha sido eliminada correctamente.",
        variant: "default",
      })
      await fetchexpenseCategories()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al eliminar la categoria de gasto",
        variant: "destructive",
      })

    } finally {
      setLoading(false)

    }
  }

  const onSubmit = async (data: ExpenseCategoryFormData) => {
    try {
      if (!selectedExpenseCategory) {
        // TODO Create new expense category
        const response = await fetch('/api/finances/expenses/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          throw new Error('Error al crear la categoria de gasto')
        }

        await fetchexpenseCategories()
        form.reset()

      } else {
        //TODO: Implement update logic
        const response = await fetch(`/api/finances/expenses/categories/${selectedExpenseCategory.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar la categoria de gasto')
        }

        await fetchexpenseCategories()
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
      setSelectedExpenseCategory(null)
    }
  }
  useEffect(() => {
    fetchexpenseCategories()
  }, [currentPage, pageSize, searchTerm, filterVisible]);

  useEffect(() => {
    setBreadcrumbs([
      { label: 'Gastos', href: "/finances/expenses" },
      { label: "Categoria de Gastos" },
    ])
  }, []);

  return (
    <DataTable
      columns={columns}
      data={expenseCategories}
      searchKey="donor"
      searchPlaceholder="Buscar por donante..."
      filters={filters}
      loading={loading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={fetchexpenseCategories}
      pagination={{
        page: currentPage,
        pageSize: pageSize,
        total: totalExpenses,
        onPageChange: setCurrentPage,
        onPageSizeChange: (pageSize) => setPageSize(pageSize),
      }}
      toolbar={
        <PermissionGuard permissions={["create_expense_categories"]}>
          <Button variant="link" asChild>
            <Link href="/finances/expenses">Volver atrás</Link>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setSelectedExpenseCategory(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Categoria de gasto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedExpenseCategory ? "Editar Categoria de gasto" : "Crear Nueva Categoria gasto"}</DialogTitle>
                <DialogDescription>
                  {selectedExpenseCategory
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
                            <Input placeholder="Pago de internet" {...field} />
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
                        : selectedExpenseCategory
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
      emptyMessage="No se encontraron gastos."
      showConfirmOnDelete={true}
    />
  )
}


export default function expenseCategoriesPage() {
  return (
    <ProtectedRoute requiredPermissions={['view_expense_categories']}>
      <ExpenseCategoriesContent />
    </ProtectedRoute>
  )
}