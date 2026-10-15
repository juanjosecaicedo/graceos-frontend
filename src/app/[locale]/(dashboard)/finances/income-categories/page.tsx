"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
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
import { Controller, useForm } from "react-hook-form";
import {
  incomeCategorySchema,
  IncomeCategoryFormData,
} from "@/modules/incomes/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/form/color-select-field";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries";
import { useIncomeCategoriesMutations } from "@/modules/income-categories/hooks/useIncomeCategoriesMutations";
import type {
  Filters,
  IncomeCategoryResource,
} from "@/modules/income-categories/types";

function IncomeCategoriesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<IncomeCategoryResource | null>(null);
  const [filters, setFilters] = useState<Filters>({ page: 1, perPage: 15 });
  const [searchTerm, setSearchTerm] = useState("");

  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_income_categories");
  const canDelete = permissions.hasPermission("delete_income_categories");
  const { setBreadcrumbs } = useBreadcrumbs();

  const { data, isLoading } = useIncomeCategories({
    ...filters,
    ...(searchTerm && { search: searchTerm }),
  });

  const {
    create,
    update,
    destroy,
    isLoading: isMutating,
  } = useIncomeCategoriesMutations();

  const categories = data?.data ?? [];
  const meta = data?.meta;

  const form = useForm<IncomeCategoryFormData>({
    resolver: zodResolver(incomeCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3B82F6",
      visible: true,
    },
  });

  const columns: ColumnDef<IncomeCategoryResource>[] = [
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

  const tableFilters: DataTableFilter[] = [];

  const handleEdit = (category: IncomeCategoryResource) => {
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

  const onSubmit = (formData: IncomeCategoryFormData) => {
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
        },
      );
    }
  };

  useEffect(() => {
    setBreadcrumbs([
      { label: "Ingresos", href: "/finances/incomes" },
      { label: "Categorías de Ingresos" },
    ]);
  }, [setBreadcrumbs]);

  return (
    <DataTable
      columns={columns}
      data={categories}
      searchKey="attributes.name"
      searchPlaceholder="Buscar por nombre..."
      filters={tableFilters}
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
        onPageSizeChange: (perPage) =>
          setFilters((prev) => ({ ...prev, perPage })),
      }}
      toolbar={
        <PermissionGuard permissions={["create_income_categories"]}>
          <Button variant="link" asChild>
            <Link href="/finances/incomes">Volver atrás</Link>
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
                Nueva Categoría de Ingreso
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedCategory
                    ? "Editar Categoría de Ingreso"
                    : "Crear Nueva Categoría de Ingreso"}
                </DialogTitle>
                <DialogDescription>
                  {selectedCategory
                    ? "Actualiza los datos de la categoría seleccionada."
                    : "Ingresa los datos de la nueva categoría."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-4 mt-2">
                  <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          Nombre de Categoría
                        </FieldLabel>
                        <Input
                          id={field.name}
                          placeholder="Diezmo"
                          aria-invalid={fieldState.invalid}
                          {...field}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <ColorSelectField
                    control={form.control}
                    name="color"
                    label="Color de Categoría"
                  />
                  <Controller
                    control={form.control}
                    name="description"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                          Descripción
                        </FieldLabel>
                        <Textarea
                          id={field.name}
                          placeholder="Descripción de la categoría"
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
                    disabled={
                      form.formState.isSubmitting ||
                      create.isPending ||
                      update.isPending
                    }
                  >
                    {form.formState.isSubmitting ||
                    create.isPending ||
                    update.isPending
                      ? "Guardando..."
                      : selectedCategory
                        ? "Actualizar Categoría"
                        : "Crear Categoría"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron categorías de ingresos."
      showConfirmOnDelete={true}
    />
  );
}

export default function IncomeCategoriesPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_income_categories"]}>
      <IncomeCategoriesContent />
    </ProtectedRoute>
  );
}
