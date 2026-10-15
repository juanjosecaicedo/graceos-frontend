"use client";

import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";
import { useMemo, useState } from "react";
import { Filters, DistrictResource } from "@/modules/districts/types";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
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
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { useDistrictsMutations } from "@/modules/districts/hooks/useDistrictsMutations";

interface DistrictFormData {
  name: string;
  description: string;
}

export default function DistrictsPage() {
  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.DISTRICTS.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.DISTRICTS.DELETE);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDistrict, setSelectedDistrict] =
    useState<DistrictResource | null>(null);

  const form = useForm<DistrictFormData>({
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const {
    create,
    update,
    destroy,
    isLoading: mutationLoading,
  } = useDistrictsMutations();

  const handleEdit = async (district: DistrictResource) => {
    setSelectedDistrict(district);
    setIsDialogOpen(true);
    form.reset({
      name: district.attributes.name,
      description: district.attributes.description || "",
    });
  };

  const handleDelete = async (id: number | string) => {
    try {
      await destroy.mutateAsync(id);
    } catch (e) {
      console.error(e);
    }
  };

  const { data: districtsData, isLoading } = useDistricts(filtersData);
  const districts = useMemo(() => districtsData?.data || [], [districtsData]);

  const columns: ColumnDef<DistrictResource, any>[] = [
    {
      accessorFn: (row) => row.attributes.name,
      id: "name",
      header: "Nombre",
    },
    {
      accessorFn: (row) => row.attributes.description,
      id: "description",
      header: "Descripción",
      cell: ({ row }) => <div>{row.original.attributes.description}</div>,
    },
  ];

  const resetForm = () => {
    form.reset({
      name: "",
      description: "",
    });
  };

  const handleSubmit = async (data: DistrictFormData) => {
    try {
      if (selectedDistrict) {
        await update.mutateAsync({
          id: selectedDistrict.id,
          ...data,
        });
      } else {
        await create.mutateAsync(data);
      }
      form.reset();
      setIsDialogOpen(false);
      setSelectedDistrict(null);
    } catch (e) {
      console.error(e);
    }
  };

  const loading = mutationLoading || isLoading;
  return (
    <LayoutPage
      permission_view={PERMISSIONS.DISTRICTS.VIEW}
      breadcrumbs={[{ label: "Dístritos" }]}
      title="Distritos"
      description="Gestión districtos de las iglesias"
    >
      <DataTable
        columns={columns}
        data={districts}
        searchPlaceholder="Buscar nombre..."
        onSearchChange={(value) => {
          setFiltersData((prev) => ({
            ...prev,
            search: value,
            page: 1,
          }));
        }}
        filters={[]}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        timestamps
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DISTRICTS.CREATE]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedDistrict(null);
                    resetForm();
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Distrito
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedDistrict
                      ? "Editar Distrito"
                      : "Crear Nuevo Distrito"}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedDistrict
                      ? "Actualiza los datos del Distrito seleccionado."
                      : "Ingresa los datos del nuevo Distrito del sistema."}
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-4"
                >
                  <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Nombre</FieldLabel>
                        <Input
                          id={field.name}
                          placeholder="Distrito A"
                          aria-invalid={fieldState.invalid}
                          {...field}
                        />
                        <FieldDescription>
                          Nombre del distrito.
                        </FieldDescription>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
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
                          placeholder="Descripción"
                          aria-invalid={fieldState.invalid}
                          {...field}
                        />
                        <FieldDescription>
                          (opcional) Agrega una descripción detallada del
                          distrito.
                        </FieldDescription>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                    >
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedDistrict
                          ? "Actualizar Distrito"
                          : "Crear Distrito"}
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
