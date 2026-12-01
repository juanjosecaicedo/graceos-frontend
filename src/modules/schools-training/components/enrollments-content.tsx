"use client";

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useTableUrlState } from "@/hooks/use-table-url-state";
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

const ENROLLMENTS_TABLE_SCHEMA = {
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "complete", "canceled"] },
} as const;

export default function EnrollmentsContent({ courseId }: { courseId?: number | string }) {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseEnrollmentResource | null>(null);
  const { hasPermission } = usePermissions();

  const urlState = useTableUrlState({ schema: ENROLLMENTS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: CourseEnrollmentFilters = useMemo(() => ({
    search: urlState.search, page: urlState.page, perPage: urlState.perPage,
    course_id: courseId ? Number(courseId) : undefined,
    status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
  }), [urlState.search, urlState.page, urlState.perPage, courseId, urlState.filters.status]);

  const { data, isLoading, refetch } = useEnrollments(filtersData);
  const enrollments = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total || 0,
  }), [urlState.page, urlState.perPage, data]);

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
      onChange: (v) => urlState.setFilter("status", v),
      value: urlState.filters.status,
      options: [{ label: t("common.all"), value: "all" }, { label: t("schools.status.active"), value: "active" }, { label: t("schools.enrollments.status_complete"), value: "complete" }, { label: t("schools.enrollments.status_canceled"), value: "canceled" }],
    },
  ];

  return (
    <DataTable
      columns={getEnrollmentColumns(t)}
      data={enrollments}
      searchKey="attributes.member_name"
      searchPlaceholder={t("schools.enrollments.search_placeholder")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      loading={isLoading || isMutating}
      onEdit={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.EDIT) ? handleEdit : undefined}
      onDelete={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.DELETE) ? (id) => destroy.mutate(id) : undefined}
      onRefresh={refetch}
      pagination={{ ...pagination, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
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
