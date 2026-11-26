"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCourseSchema, CourseFormData } from "@/modules/schools-training/validations";
import { CourseFilters, CourseResource } from "@/modules/schools-training/types";
import { useCourses } from "../hooks/useCoursesQueries";
import { useCoursesMutations } from "../hooks/useCoursesMutations";
import { CourseFormDialog } from "./course-form-dialog";
import { CourseStats } from "./course-stats";
import { CoursesGridView } from "./courses-grid-view";
import { CoursesTableView } from "./courses-table-view";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { LayoutGrid, List } from "lucide-react";
import { PERMISSIONS } from "@/lib/permissions";

const COURSES_TABLE_SCHEMA = {
  level: { type: "string", defaultValue: "all", allowedValues: ["all", "basic", "intermediate", "advanced"] },
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive"] },
} as const;

export default function CoursesContent() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseResource | null>(null);
  const urlState = useTableUrlState({ schema: COURSES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 12, allowedPageSizes: [5, 10, 12, 25, 50] });
  const filtersData: CourseFilters = useMemo(() => ({
    search: urlState.search, page: urlState.page, perPage: urlState.perPage,
    level: urlState.filters.level === "all" ? undefined : urlState.filters.level,
    status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
  }), [urlState.search, urlState.page, urlState.perPage, urlState.filters.level, urlState.filters.status]);

  const { data, isLoading, refetch } = useCourses(filtersData);
  const courses = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total || 0 }), [urlState.page, urlState.perPage, data]);

  const { create, update, destroy, isLoading: isMutating } = useCoursesMutations();
  const form = useForm<CourseFormData>({ resolver: zodResolver(getCourseSchema(t)), defaultValues: { status: "active", level: "basic", is_public_to_members: true, tutor_ids: [] } });

  const onSubmit = async (formData: CourseFormData) => {
    if (!selected) await create.mutateAsync(formData);
    else await update.mutateAsync({ id: selected.id, ...formData });
    setIsDialogOpen(false);
    form.reset({ status: "active", level: "basic", is_public_to_members: true, tutor_ids: [] });
    setSelected(null);
  };

  const handleEdit = (c: CourseResource) => {
    setSelected(c);
    setIsDialogOpen(true);
    const { name, description, level, status, is_public_to_members, church_id, tutor_ids } = c.attributes;
    form.reset({ name, description, level, status, is_public_to_members: is_public_to_members ?? true, church_id, tutor_ids: tutor_ids ?? [] });
  };

  const filters = [
    {
      key: "level",
      label: t("schools.table.level"),
      onChange: (v: string) => urlState.setFilter("level", v),
      value: urlState.filters.level,
      options: [{ label: t("schools.filters.all_levels"), value: "all" }, { label: t("schools.levels.basic"), value: "basic" }, { label: t("schools.levels.intermediate"), value: "intermediate" }, { label: t("schools.levels.advanced"), value: "advanced" }],
    },
    {
      key: "status",
      label: t("schools.table.status"),
      onChange: (v: string) => urlState.setFilter("status", v),
      value: urlState.filters.status,
      options: [{ label: t("schools.filters.all_statuses"), value: "all" }, { label: t("schools.status.active"), value: "active" }, { label: t("schools.status.inactive"), value: "inactive" }],
    },
  ];

  return (
    <div className="space-y-6">
      <CourseStats courses={courses} totalCount={pagination.total} isLoading={isLoading} />
      <div className="flex items-center justify-between gap-2">
        <CourseFormDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} form={form} onSubmit={onSubmit} selected={selected} onReset={() => { setSelected(null); form.reset({ status: "active", level: "basic", is_public_to_members: true, tutor_ids: [] }); }} />
        <div className="flex items-center rounded-lg border bg-muted/40 p-0.5">
          <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="sm" onClick={() => setViewMode("grid")} className="size-8 p-0"><LayoutGrid className="size-4" /></Button>
          <Button variant={viewMode === "table" ? "secondary" : "ghost"} size="sm" onClick={() => setViewMode("table")} className="size-8 p-0"><List className="size-4" /></Button>
        </div>
      </div>
      {viewMode === "grid" ? (
        <CoursesGridView courses={courses} isLoading={isLoading || isMutating} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onSelect={(c) => router.push(`/${locale}/schools-training/${c.id}`)} />
      ) : (
        <CoursesTableView courses={courses} isLoading={isLoading || isMutating} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} searchValue={urlState.search} onSearchChange={urlState.setSearch} onResetFilters={urlState.resetFilters} filters={filters} pagination={pagination} onPageChange={urlState.setPage} onPageSizeChange={urlState.setPageSize} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onRefresh={refetch} />
      )}
    </div>
  );
}
