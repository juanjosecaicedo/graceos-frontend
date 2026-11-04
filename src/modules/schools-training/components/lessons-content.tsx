"use client";

import { useMemo, useState } from "react";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  lessonSchema,
  LessonFormData,
} from "@/modules/schools-training/validations";
import {
  CourseLessonFilters,
  CourseLessonResource,
} from "@/modules/schools-training/types";
import { useLessons } from "../hooks/useLessonsQueries";
import { useLessonsMutations } from "../hooks/useLessonsMutations";
import { getLessonColumns } from "./lesson-columns";
import { LessonFormDialog } from "./lesson-form-dialog";
import { useTranslation } from "@/context/i18n-context";

export default function LessonsContent() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseLessonResource | null>(null);

  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_courses");
  const canDelete = hasPermission("delete_courses");

  const [filtersData, setFiltersData] = useState<CourseLessonFilters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const { data, isLoading, refetch } = useLessons(filtersData);
  const lessons = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page || 1,
      pageSize: data?.meta?.per_page || 10,
      total: data?.meta?.total || 0,
    }),
    [data],
  );

  const {
    create,
    update,
    destroy,
    isLoading: isMutationLoading,
  } = useLessonsMutations();

  const filters: DataTableFilter[] = [
    {
      key: "is_published",
      label: t('schools.lessons.published'),
      onChange: (value) => {
        handleGenericFilterChange(
          "is_published",
          value === "all" ? undefined : value === "true",
          setFiltersData,
        );
      },
      value:
        filtersData.is_published === undefined
          ? "all"
          : String(filtersData.is_published),
      options: [
        { label: t('common.all'), value: "all" },
        { label: t('schools.lessons.published_only'), value: "true" },
        { label: t('schools.lessons.unpublished'), value: "false" },
      ],
    },
  ];

  const form = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { is_published: false },
  });

  const onSubmit = async (formData: LessonFormData) => {
    if (!selected) {
      await create.mutateAsync(formData);
    } else {
      await update.mutateAsync({ id: selected.id, ...formData });
    }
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
      course_id: lesson.attributes.course_id,
    });
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id);
  };

  const handleReset = () => {
    setSelected(null);
    form.reset({ is_published: false });
  };

  return (
    <DataTable
      columns={getLessonColumns(t)}
      data={lessons}
      searchKey="attributes.name"
      searchPlaceholder={t('schools.lessons.search_placeholder')}
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        ...pagination,
        onPageChange: (page) => {
          handleGenericFilterChange("page", page, setFiltersData);
        },
        onPageSizeChange: (pageSize) => {
          handleGenericFilterChange("perPage", pageSize, setFiltersData);
        },
      }}
      toolbar={
        <PermissionGuard permissions={["create_courses"]}>
          <LessonFormDialog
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
      emptyMessage={t('schools.lessons.empty_message')}
      showConfirmOnDelete={true}
    />
  );
}
