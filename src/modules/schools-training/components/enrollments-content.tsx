"use client";

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getEnrollmentSchema, EnrollmentFormData } from "@/modules/schools-training/validations";
import { CourseEnrollmentFilters, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useEnrollments } from "../hooks/useEnrollmentsQueries";
import { useEnrollmentsMutations } from "../hooks/useEnrollmentsMutations";
import { getEnrollmentColumns } from "./enrollment-columns";
import { EnrollmentFormDialog } from "./enrollment-form-dialog";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function EnrollmentsContent({ courseId }: { courseId?: number | string }) {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseEnrollmentResource | null>(null);
  const { hasPermission } = usePermissions();

  const [filtersData, setFiltersData] = useState<CourseEnrollmentFilters>({
    search: "", page: 1, perPage: 10, course_id: courseId ? Number(courseId) : undefined,
  });

  const { data, isLoading, refetch } = useEnrollments(filtersData);
  const enrollments = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page || 1, pageSize: data?.meta?.per_page || 10, total: data?.meta?.total || 0,
  }), [data]);

  const { create, update, destroy, isLoading: isMutating } = useEnrollmentsMutations();
  const form = useForm<EnrollmentFormData>({
    resolver: zodResolver(getEnrollmentSchema(t)),
    defaultValues: { status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0], course_id: courseId ? Number(courseId) : undefined },
  });

  const onSubmit = async (data: EnrollmentFormData) => {
    if (!selected) await create.mutateAsync(data);
    else await update.mutateAsync({ id: selected.id, ...data });
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (enr: CourseEnrollmentResource) => {
    setSelected(enr);
    setIsDialogOpen(true);
    form.reset({ enrolled_at: enr.attributes.enrolled_at, status: enr.attributes.status, progress: Number(enr.attributes.progress), completed_at: enr.attributes.completed_at ?? "", course_id: enr.attributes.course_id, member_id: enr.attributes.member_id });
  };

  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: t("schools.table.status"),
      onChange: (v) => handleGenericFilterChange("status", v === "all" ? undefined : v, setFiltersData),
      value: filtersData.status ?? "all",
      options: [{ label: t("common.all"), value: "all" }, { label: t("schools.status.active"), value: "active" }, { label: t("schools.enrollments.status_complete"), value: "complete" }, { label: t("schools.enrollments.status_canceled"), value: "canceled" }],
    },
  ];

  return (
    <DataTable
      columns={getEnrollmentColumns(t)}
      data={enrollments}
      searchKey="attributes.member_name"
      searchPlaceholder={t("schools.enrollments.search_placeholder")}
      filters={filters}
      loading={isLoading || isMutating}
      onEdit={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.EDIT) ? handleEdit : undefined}
      onDelete={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.DELETE) ? (id) => destroy.mutate(id) : undefined}
      onRefresh={refetch}
      pagination={{ ...pagination, onPageChange: (p) => handleGenericFilterChange("page", p, setFiltersData), onPageSizeChange: (s) => handleGenericFilterChange("perPage", s, setFiltersData) }}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.COURSE_ENROLLMENTS.CREATE]}>
          <EnrollmentFormDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} form={form} onSubmit={onSubmit} selected={selected} onReset={() => { setSelected(null); form.reset({ status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0], course_id: courseId ? Number(courseId) : undefined }); }} hideCourseId={Boolean(courseId)} />
        </PermissionGuard>
      }
      emptyMessage={t("schools.enrollments.empty_message")}
      showConfirmOnDelete
    />
  );
}
