"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, MapPin } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { formatPrice } from "@/lib/utils";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import ChurchField from "@/components/forms/ChurchField";
import DateField from "@/components/form/date-field";
import { format } from "date-fns";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useInventories } from "@/modules/inventories/hooks/useInventoriesQueries";
import { useInventoriesMutations } from "@/modules/inventories/hooks/useInventoriesMutations";
import type {
  InventoryResource,
  InventoryCondition,
  Filters,
} from "@/modules/inventories/types";
import MemberComboboxField from "@/components/member-field";

const conditions: {
  value: InventoryCondition;
  label: string;
  color: string;
}[] = [
  { value: "new", label: "Nuevo", color: "bg-green-100 text-green-800" },
  { value: "used", label: "Usado", color: "bg-gray-100 text-gray-800" },
  { value: "good", label: "Bueno", color: "bg-blue-100 text-blue-800" },
  {
    value: "repaired",
    label: "Reparado",
    color: "bg-yellow-100 text-yellow-800",
  },
  { value: "damaged", label: "Dañado", color: "bg-orange-100 text-orange-800" },
  {
    value: "out_of_service",
    label: "Fuera de Servicio",
    color: "bg-red-100 text-red-800",
  },
];

const getConditionBadge = (condition: string) => {
  const found = conditions.find((c) => c.value === condition);
  return found ? (
    <Badge className={found.color}>{found.label}</Badge>
  ) : (
    <Badge>{condition}</Badge>
  );
};

interface InventoryFormData {
  name: string;
  description: string;
  code: string;
  condition: InventoryCondition;
  location: string;
  quantity: number;
  acquisition_value: number;
  acquisition_date: Date | undefined;
  expiration_date?: Date;
  notes: string;
  responsible_id?: number;
  church_id: number;
}

export default function InventoryPage() {
  const [selectedCondition, setSelectedCondition] = useState<string>("all");
  const [selectedChurch, setSelectedChurch] = useState<number | undefined>();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryResource | null>(
    null,
  );

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { hasPermission } = usePermissions();

  const form = useForm<InventoryFormData>({
    defaultValues: {
      name: "",
      description: "",
      code: "",
      condition: "new",
      location: "",
      quantity: 1,
      acquisition_value: 0,
      acquisition_date: undefined,
      notes: "",
    },
  });

  const { data: inventoryData, isLoading } = useInventories({
    ...filtersData,
    ...(selectedCondition !== "all" && {
      condition: selectedCondition as InventoryCondition,
    }),
    ...(selectedChurch !== undefined && { church_id: selectedChurch }),
  });

  const {
    create,
    update,
    destroy,
    isLoading: mutationLoading,
  } = useInventoriesMutations();

  const items = useMemo(() => inventoryData?.data || [], [inventoryData]);
  const meta = inventoryData?.meta;

  const columns: ColumnDef<InventoryResource>[] = [
    {
      accessorFn: (row) => row.attributes.code,
      id: "code",
      header: "Código",
    },
    {
      accessorFn: (row) => row.attributes.name,
      id: "name",
      header: "Nombre",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.attributes.name}</div>
          <div className="text-sm text-muted-foreground">
            {row.original.attributes.description}
          </div>
        </div>
      ),
    },
    {
      accessorFn: (row) => row.attributes.condition,
      id: "condition",
      header: "Condición",
      cell: ({ row }) => getConditionBadge(row.original.attributes.condition),
    },
    {
      accessorFn: (row) => row.attributes.location,
      id: "location",
      header: "Ubicación",
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="mr-1 h-3 w-3" />
          {row.original.attributes.location}
        </div>
      ),
    },
    {
      accessorFn: (row) => row.attributes.quantity,
      id: "quantity",
      header: "Cantidad",
      cell: ({ row }) => (
        <span className="font-semibold">
          {row.original.attributes.quantity}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.acquisition_value,
      id: "acquisition_value",
      header: "Valor",
      cell: ({ row }) => (
        <span className="font-semibold">
          {formatPrice(parseFloat(row.original.attributes.acquisition_value))}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.acquisition_date,
      id: "acquisition_date",
      header: "Fecha Adquisición",
      cell: ({ row }) => (
        <span>{row.original.attributes.acquisition_date}</span>
      ),
    },
    {
      accessorFn: (row) => row.attributes.created_at,
      id: "created_at",
      header: "Creado",
      cell: ({ row }) => <span>{row.original.attributes.created_at}</span>,
    },
  ];

  const tableFilters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "condition",
        label: "Condición",
        value: selectedCondition,
        onChange: (value) => {
          setSelectedCondition(value);
          setFiltersData((prev) => ({ ...prev, page: 1 }));
        },
        options: [
          { label: "Todas las condiciones", value: "all" },
          ...conditions.map((c) => ({ label: c.label, value: c.value })),
        ],
      },
    ],
    [selectedCondition],
  );

  const handleEdit = (item: InventoryResource) => {
    setSelectedItem(item);
    form.reset({
      name: item.attributes.name,
      code: item.attributes.code,
      description: item.attributes.description ?? "",
      condition: item.attributes.condition,
      location: item.attributes.location,
      quantity: item.attributes.quantity,
      acquisition_value: parseFloat(item.attributes.acquisition_value),
      acquisition_date: item.attributes.acquisition_date
        ? new Date(item.attributes.acquisition_date)
        : undefined,
      expiration_date: item.attributes.expiration_date
        ? new Date(item.attributes.expiration_date)
        : undefined,
      notes: item.attributes.notes ?? "",
      responsible_id: item.attributes.responsible_id ?? undefined,
      church_id: item.attributes.church_id ?? 0,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string | number) => {
    try {
      await destroy.mutateAsync(id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReset = () => {
    form.reset({
      name: "",
      description: "",
      code: "",
      condition: "new",
      location: "",
      quantity: 1,
      acquisition_value: 0,
      notes: "",
      acquisition_date: undefined,
    });
  };

  const onSubmit = async (formData: InventoryFormData) => {
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        code: formData.code,
        condition: formData.condition,
        location: formData.location,
        quantity: formData.quantity,
        acquisition_value: formData.acquisition_value,
        acquisition_date: formData.acquisition_date
          ? format(formData.acquisition_date, "yyyy-MM-dd")
          : "",
        expiration_date: formData.expiration_date
          ? format(formData.expiration_date, "yyyy-MM-dd")
          : undefined,
        notes: formData.notes || undefined,
        responsible_id: formData.responsible_id,
        church_id: formData.church_id,
      };

      if (selectedItem) {
        await update.mutateAsync({ id: selectedItem.id, ...payload });
      } else {
        await create.mutateAsync(payload);
      }

      form.reset();
      setIsDialogOpen(false);
      setSelectedItem(null);
    } catch (e) {
      console.error(e);
    }
  };

  const loading = isLoading || mutationLoading;

  return (
    <LayoutPage
      breadcrumbs={[{ label: "Inventario" }]}
      permission_view={"view_inventory"}
      title="Inventario"
      description="Gestión de activos fijos de la iglesia"
    >
      <DataTable
        columns={columns}
        data={items}
        filters={tableFilters}
        searchPlaceholder="Buscar por nombre o código..."
        loading={loading}
        onSearchChange={(value) => {
          setFiltersData((prev) => ({ ...prev, search: value, page: 1 }));
        }}
        onEdit={hasPermission("edit_inventory") ? handleEdit : undefined}
        onDelete={hasPermission("delete_inventory") ? handleDelete : undefined}
        showConfirmOnDelete={true}
        pagination={
          meta
            ? {
                page: meta.current_page,
                pageSize: meta.per_page,
                total: meta.total,
                onPageChange: (page) =>
                  setFiltersData((prev) => ({ ...prev, page })),
                onPageSizeChange: (perPage) =>
                  setFiltersData((prev) => ({ ...prev, perPage, page: 1 })),
              }
            : undefined
        }
        onChangeChurch={(value) => setSelectedChurch(value)}
        enableSorting={true}
        toolbar={
          <PermissionGuard permissions={["create_inventory"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedItem(null);
                    handleReset();
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Activo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedItem ? "Editar Activo" : "Agregar Nuevo Activo"}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedItem
                      ? "Actualiza la información del activo seleccionado."
                      : "Completa la información del nuevo activo para agregarlo al inventario."}
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      control={form.control}
                      name="name"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>Nombre *</FieldLabel>
                          <Input
                            id={field.name}
                            aria-invalid={fieldState.invalid}
                            {...field}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                    <Controller
                      control={form.control}
                      name="code"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>Código *</FieldLabel>
                          <Input
                            id={field.name}
                            placeholder="INV-2026-001"
                            aria-invalid={fieldState.invalid}
                            {...field}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </div>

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
                          className="resize-none"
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

                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      control={form.control}
                      name="condition"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            Condición *
                          </FieldLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <SelectTrigger
                              id={field.name}
                              className="w-full"
                              aria-invalid={fieldState.invalid}
                            >
                              <SelectValue placeholder="Seleccionar condición" />
                            </SelectTrigger>
                            <SelectContent>
                              {conditions.map((condition) => (
                                <SelectItem
                                  key={condition.value}
                                  value={condition.value}
                                >
                                  {condition.label}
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
                      control={form.control}
                      name="location"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            Ubicación *
                          </FieldLabel>
                          <Input
                            id={field.name}
                            placeholder="Salón principal"
                            aria-invalid={fieldState.invalid}
                            {...field}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <Controller
                      control={form.control}
                      name="quantity"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            Cantidad *
                          </FieldLabel>
                          <Input
                            id={field.name}
                            type="number"
                            min={1}
                            aria-invalid={fieldState.invalid}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                            value={field.value ?? ""}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                    <Controller
                      control={form.control}
                      name="acquisition_value"
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name}>
                            Valor de Adquisición *
                          </FieldLabel>
                          <Input
                            id={field.name}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            aria-invalid={fieldState.invalid}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                            value={field.value ?? ""}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                    <DateField
                      form={form}
                      name="acquisition_date"
                      label="Fecha de Adquisición *"
                      placeholder="Seleccionar fecha"
                    />
                  </div>

                  <DateField
                    form={form}
                    name="expiration_date"
                    label="Fecha de Vencimiento"
                    placeholder="Seleccionar fecha (opcional)"
                  />

                  <Controller
                    control={form.control}
                    name="responsible_id"
                    render={({ field, fieldState }) => (
                      <Field
                        data-invalid={fieldState.invalid}
                        className="flex flex-col"
                      >
                        <FieldLabel htmlFor={field.name}>
                          Responsable
                        </FieldLabel>
                        <MemberComboboxField
                          id={field.name}
                          type="openField"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Seleccionar responsable"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <ChurchField
                    form={form}
                    name="church_id"
                    label="Iglesia"
                    placeholder="Iglesia"
                  />

                  <Controller
                    control={form.control}
                    name="notes"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Notas</FieldLabel>
                        <Textarea
                          id={field.name}
                          className="resize-none"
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

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                    >
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedItem
                          ? "Actualizar Activo"
                          : "Agregar Activo"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
      />
    </LayoutPage>
  );
}
