"use client"

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { courseSchema, CourseFormData } from "@/modules/schools-training/validations";
import { CourseFilters, CourseResource } from "@/modules/schools-training/types";
import { useCourses } from "@/modules/schools-training/hooks/useCoursesQueries";
import { useCoursesMutations } from "@/modules/schools-training/hooks/useCoursesMutations";
import { courseColumns } from "@/modules/schools-training/components/course-columns";
import { CourseFormDialog } from "@/modules/schools-training/components/course-form-dialog";
import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";

function CoursesListContent() {
  const router = useRouter();
  const { locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission('edit_courses');
  const canDelete = hasPermission('delete_courses');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseResource | null>(null);

  const [filtersData, setFiltersData] = useState<CourseFilters>({
    search: '',
    page: 1,
    perPage: 10,
  });

  const { data, isLoading, refetch } = useCourses(filtersData);
  const courses = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page || 1,
    pageSize: data?.meta?.per_page || 10,
    total: data?.meta?.total || 0,
  }), [data]);

  const { create, update, destroy, isLoading: isMutationLoading } = useCoursesMutations();

  const filters: DataTableFilter[] = [
    {
      key: 'level',
      label: 'Nivel',
      onChange: (value) => handleGenericFilterChange('level', value === 'all' ? undefined : value, setFiltersData),
      value: filtersData.level ?? 'all',
      options: [
        { label: 'Todos', value: 'all' },
        { label: 'Básico', value: 'basic' },
        { label: 'Intermedio', value: 'intermediate' },
      ],
    },
    {
      key: 'status',
      label: 'Estado',
      onChange: (value) => handleGenericFilterChange('status', value === 'all' ? undefined : value, setFiltersData),
      value: filtersData.status ?? 'all',
      options: [
        { label: 'Todos', value: 'all' },
        { label: 'Activo', value: 'active' },
        { label: 'Inactivo', value: 'inactive' },
      ],
    },
  ];

  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
  });

  const onSubmit = async (formData: CourseFormData) => {
    if (!selected) {
      await create.mutateAsync(formData);
    } else {
      await update.mutateAsync({ id: selected.id, ...formData });
    }
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (course: CourseResource) => {
    setSelected(course);
    setIsDialogOpen(true);
    form.reset({
      name: course.attributes.name,
      description: course.attributes.description ?? '',
      level: course.attributes.level,
      status: course.attributes.status,
      church_id: course.attributes.church_id,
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
      columns={courseColumns}
      data={courses}
      searchKey="attributes.name"
      searchPlaceholder="Buscar cursos..."
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      onRowClick={(row) => router.push(`/${locale}/schools-training/${row.id}`)}
      pagination={{
        ...pagination,
        onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
        onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFiltersData),
      }}
      onChangeChurch={(churchId) => handleGenericFilterChange('church_id', churchId, setFiltersData)}
      toolbar={
        <PermissionGuard permissions={["create_courses"]}>
          <CourseFormDialog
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
      emptyMessage="No se encontraron cursos."
      showConfirmOnDelete={true}
    />
  );
}

export default function SchoolsTrainingPage() {
  return (
    <LayoutPage
      title="Escuelas y Formación"
      description="Gestiona cursos y asigna participantes."
      permission_view="view_inventory"
      breadcrumbs={[{ label: "Escuelas y Formación", href: "/schools-training" }]}
    >
      <CoursesListContent />
    </LayoutPage>
  );
}
