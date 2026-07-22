"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DataTable } from "@/components/data-table";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { expenseCategorySchema } from "@/modules/expenses/validations";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useExpenseCategories } from "@/modules/expense-categories/hooks/useExpenseCategoriesQueries";
import { useExpenseCategoriesMutations } from "@/modules/expense-categories/hooks/useExpenseCategoriesMutations";
import type { Filters, ExpenseCategoryResource } from "@/modules/expense-categories/types";

function ExpenseCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategoryResource | null>(null);
  const [filters, setFilters] = useState<Filters>({ page: 1, perPage: 15 });
  const [searchTerm, setSearchTerm] = useState("");

  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_expense_categories");
  const canDelete = permissions.hasPermission("delete_expense_categories");
  const { setBreadcrumbs } = useBreadcrumbs();

  const { data, isLoading } = useExpenseCategories({
    ...filters,
    ...(searchTerm && { search: searchTerm }),
  });

  const { create, update, destroy, isLoading: isMutating } = useExpenseCategoriesMutations();

  const categories = data?.data ?? [];
  const meta = data?.meta;

  type FormInput = z.input<typeof expenseCategorySchema>;
  type FormOutput = z.output<typeof expenseCategorySchema>;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(expenseCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3B82F6",
    },
  });

  const columns: ColumnDef<ExpenseCategoryResource>[] = [
    {
      accessorKey: "attributes.name",
      header: "Nombre",
      cell: ({ row }) => {
        const { color, name } = row.original.attributes;
        return (
          <div className="flex items-center gap-2">
            <ColorDot color={color} />
            <span className="font-medium">{name}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.description",
      header: "Descripción",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.attributes.description || "Sin descripción"}
        </span>
      ),
    },
    {
      accessorKey: "attributes.color",
      header: "Color",
      cell: ({ row }) => (
        <Badge style={{ backgroundColor: row.original.attributes.color }}>
          {row.original.attributes.color}
        </Badge>
      ),
    },
    {
      accessorKey: "metadata",
      header: "Metadatos",
      cell: ({ row }) => {
        const { created_at, updated_at } = row.original.attributes;
        return (
          <div className="text-xs text-muted-foreground">
            <div>Creado: {new Date(created_at).toLocaleDateString()}</div>
            <div>Actualizado: {new Date(updated_at).toLocaleDateString()}</div>
          </div>
        );
      },
    },
  ];

  const handleEdit = (category: ExpenseCategoryResource) => {
    setSelectedCategory(category);
    form.reset({
      name: category.attributes.name,
      description: category.attributes.description ?? "",
      color: category.attributes.color,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    destroy.mutate(id);
  };

  const onSubmit = (formData: FormOutput) => {
    const payload = {
      name: formData.name,
      description: formData.description,
      color: formData.color,
    };

    if (!selectedCategory) {
      create.mutate(payload, {
        onSuccess: () => {
          setIsDialogOpen(false);
          form.reset();
        },
      });
    } else {
      update.mutate(
        { id: selectedCategory.id, ...payload },
        {
          onSuccess: () => {
            setIsDialogOpen(false);
            setSelectedCategory(null);
            form.reset();
          },
        }
      );
    }
  };

  useEffect(() => {
    setBreadcrumbs([
      { label: "Gastos", href: "/finances/expenses" },
      { label: "Categorías de Gastos" },
    ]);
  }, [setBreadcrumbs]);

  return (
    <DataTable
      columns={columns}
      data={categories}
      searchKey="attributes.name"
      searchPlaceholder="Buscar por nombre..."
      filters={[]}
      loading={isLoading || isMutating}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={() => setFilters((prev) => ({ ...prev }))}
      onSearchChange={setSearchTerm}
      pagination={{
        page: meta?.current_page ?? 1,
        pageSize: meta?.per_page ?? 15,
        total: meta?.total ?? 0,
        onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
        onPageSizeChange: (perPage) => setFilters((prev) => ({ ...prev, perPage })),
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
                  setSelectedCategory(null);
                  form.reset();
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Nueva Categoría de Gasto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedCategory ? "Editar Categoría de Gasto" : "Crear Nueva Categoría de Gasto"}
                </DialogTitle>
                <DialogDescription>
                  {selectedCategory
                    ? "Actualiza los datos de la categoría seleccionada."
                    : "Ingresa los datos de la nueva categoría."}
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
                          <FormLabel>Nombre de Categoría</FormLabel>
                          <FormControl>
                            <Input placeholder="Servicios" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2 mt-2">
                    <ColorSelectField control={form.control} name="color" label="Color de Categoría" />
                  </div>
                  <div className="space-y-2 mt-2">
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
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setIsDialogOpen(false)}
                    >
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
                        ? "Actualizar Categoría"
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
      emptyMessage="No se encontraron categorías de gastos."
      showConfirmOnDelete={true}
    />
  );
}

export default function ExpenseCategoriesPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_expense_categories"]}>
      <ExpenseCategoriesContent />
    </ProtectedRoute>
  );
}
