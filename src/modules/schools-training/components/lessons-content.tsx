"use client";

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getLessonSchema, LessonFormData } from "@/modules/schools-training/validations";
import { CourseLessonFilters, CourseLessonResource } from "@/modules/schools-training/types";
import { useLessons } from "../hooks/useLessonsQueries";
import { useLessonsMutations } from "../hooks/useLessonsMutations";
import { getLessonColumns } from "./lesson-columns";
import { LessonFormDialog } from "./lesson-form-dialog";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

const LESSONS_TABLE_SCHEMA = {
  is_published: { type: "string", defaultValue: "all", allowedValues: ["all", "true", "false"] },
} as const;

export default function LessonsContent({ courseId }: { courseId?: number | string }) {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseLessonResource | null>(null);
  const { hasPermission } = usePermissions();

  const urlState = useTableUrlState({ schema: LESSONS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: CourseLessonFilters = useMemo(() => ({
    search: urlState.search, page: urlState.page, perPage: urlState.perPage,
    course_id: courseId ? Number(courseId) : undefined,
    is_published: urlState.filters.is_published === "all" ? undefined : urlState.filters.is_published === "true",
  }), [urlState.search, urlState.page, urlState.perPage, courseId, urlState.filters.is_published]);

  const { data, isLoading, refetch } = useLessons(filtersData);
  const lessons = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total || 0,
  }), [urlState.page, urlState.perPage, data]);

  const { create, update, destroy, isLoading: isMutating } = useLessonsMutations();
  const form = useForm<LessonFormData>({
    resolver: zodResolver(getLessonSchema(t)),
    defaultValues: { is_published: false, order: 1, duration_minutes: 45, course_id: courseId ? Number(courseId) : undefined },
  });

  const onSubmit = async (formData: LessonFormData) => {
    if (!selected) await create.mutateAsync(formData);
    else await update.mutateAsync({ id: selected.id, ...formData });
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (lesson: CourseLessonResource) => {
    setSelected(lesson);
    setIsDialogOpen(true);
    form.reset({
      name: lesson.attributes.name,
      content: lesson.attributes.content ?? "",
      order: lesson.attributes.order,
      duration_minutes: lesson.attributes.duration_minutes,
      is_published: lesson.attributes.is_published,
      video_url: lesson.attributes.video_url ?? "",
      video_file_id: lesson.attributes.video_file_id ?? null,
      thumbnail_file_id: lesson.attributes.thumbnail_file_id ?? null,
      resource_file_ids: lesson.attributes.resource_file_ids ?? [],
      course_id: lesson.attributes.course_id,
    });
  };

  const filters: DataTableFilter[] = [
    {
      key: "is_published",
      label: t("schools.lessons.published"),
      onChange: (v) => urlState.setFilter("is_published", v),
      value: urlState.filters.is_published,
      options: [{ label: t("common.all"), value: "all" }, { label: t("schools.lessons.published_only"), value: "true" }, { label: t("schools.lessons.unpublished"), value: "false" }],
    },
  ];

  return (
    <DataTable
      columns={getLessonColumns(t)}
      data={lessons}
      searchKey="attributes.name"
      searchPlaceholder={t("schools.lessons.search_placeholder")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      filters={filters}
      onResetFilters={urlState.resetFilters}
      loading={isLoading || isMutating}
      onEdit={hasPermission(PERMISSIONS.COURSE_LESSONS.EDIT) ? handleEdit : undefined}
      onDelete={hasPermission(PERMISSIONS.COURSE_LESSONS.DELETE) ? (id) => destroy.mutate(id) : undefined}
      onRefresh={refetch}
      pagination={{ ...pagination, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.COURSE_LESSONS.CREATE]}>
          <LessonFormDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} form={form} onSubmit={onSubmit} selected={selected} onReset={() => { setSelected(null); form.reset({ is_published: false, order: lessons.length + 1, duration_minutes: 45, course_id: courseId ? Number(courseId) : undefined }); }} hideCourseId={Boolean(courseId)} />
        </PermissionGuard>
      }
      emptyMessage={t("schools.lessons.empty_message")}
      showConfirmOnDelete
    />
  );
}
