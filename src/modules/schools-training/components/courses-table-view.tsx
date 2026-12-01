"use client";

import { CourseResource } from "@/modules/schools-training/types";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { getCourseColumns } from "./course-columns";
import { useTranslation } from "@/context/i18n-context";

interface CoursesTableViewProps {
  courses: CourseResource[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete: boolean;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  filters: DataTableFilter[];
  pagination: { page: number; pageSize: number; total: number };
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (course: CourseResource) => void;
  onDelete: (id: string | number) => void;
  onRefresh: () => void;
}

export function CoursesTableView({
  courses,
  isLoading,
  canEdit,
  canDelete,
  searchValue,
  onSearchChange,
  onResetFilters,
  filters,
  pagination,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
  onRefresh,
}: CoursesTableViewProps) {
  const { t, locale } = useTranslation();

  return (
    <DataTable
      columns={getCourseColumns(t, locale)}
      data={courses}
      searchKey="attributes.name"
      searchPlaceholder={t("schools.filters.search")}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      filters={filters}
      onResetFilters={onResetFilters}
      loading={isLoading}
      onEdit={canEdit ? onEdit : undefined}
      onDelete={canDelete ? onDelete : undefined}
      onRefresh={onRefresh}
      pagination={{
        ...pagination,
        onPageChange,
        onPageSizeChange,
      }}
      emptyMessage={t("schools.empty.message")}
      showConfirmOnDelete
    />
  );
}

