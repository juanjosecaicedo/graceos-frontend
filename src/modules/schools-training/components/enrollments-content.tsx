'use client'

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enrollmentSchema, EnrollmentFormData } from "@/modules/schools-training/validations";
import { CourseEnrollmentFilters, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useEnrollments } from "../hooks/useEnrollmentsQueries";
import { useEnrollmentsMutations } from "../hooks/useEnrollmentsMutations";
import { enrollmentColumns } from "./enrollment-columns";
import { EnrollmentFormDialog } from "./enrollment-form-dialog";

export default function EnrollmentsContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseEnrollmentResource | null>(null);

  const { hasPermission } = usePermissions();
  const canEdit = hasPermission('edit_courses');
  const canDelete = hasPermission('delete_courses');

  const [filtersData, setFiltersData] = useState<CourseEnrollmentFilters>({
    search: '',
    page: 1,
    perPage: 10,
  });

  const { data, isLoading, refetch } = useEnrollments(filtersData);
  const enrollments = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page || 1,
    pageSize: data?.meta?.per_page || 10,
    total: data?.meta?.total || 0,
  }), [data]);

  const { create, update, destroy, isLoading: isMutationLoading } = useEnrollmentsMutations();

  const filters: DataTableFilter[] = [
    {
      key: 'status',
      label: 'Estado',
      onChange: (value) => {
        handleGenericFilterChange('status', value === 'all' ? undefined : value, setFiltersData);
      },
      value: filtersData.status ?? 'all',
      options: [
        { label: 'Todos', value: 'all' },
        { label: 'Activo', value: 'active' },
        { label: 'Completado', value: 'complete' },
      ],
    },
  ];

  const form = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
  });

  const onSubmit = async (formData: EnrollmentFormData) => {
    if (!selected) {
      await create.mutateAsync(formData);
    } else {
      await update.mutateAsync({ id: selected.id, ...formData });
    }
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (enrollment: CourseEnrollmentResource) => {
    setSelected(enrollment);
    setIsDialogOpen(true);
    form.reset({
      enrolled_at: enrollment.attributes.enrolled_at,
      status: enrollment.attributes.status,
      progress: parseFloat(enrollment.attributes.progress),
      completed_at: enrollment.attributes.completed_at ?? '',
      course_id: enrollment.attributes.course_id,
      member_id: enrollment.attributes.member_id,
    });
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const handleReset = () => {
    setSelected(null);
    form.reset({});
  };

  return (
    <DataTable
      columns={enrollmentColumns}
      data={enrollments}
      searchKey="attributes.member_id"
      searchPlaceholder="Buscar inscripciones..."
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        ...pagination,
        onPageChange: (page) => {
          handleGenericFilterChange('page', page, setFiltersData);
        },
        onPageSizeChange: (pageSize) => {
          handleGenericFilterChange('perPage', pageSize, setFiltersData);
        },
      }}
      toolbar={
        <PermissionGuard permissions={["create_courses"]}>
          <EnrollmentFormDialog
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            form={form}
            onSubmit={onSubmit}
            selected={selected}
            onReset={handleReset}
          />
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron inscripciones."
      showConfirmOnDelete={true}
    />
  );
}
