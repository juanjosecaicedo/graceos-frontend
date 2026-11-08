"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { handleGenericFilterChange } from "@/lib/utils";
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

export default function CoursesContent() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selected, setSelected] = useState<CourseResource | null>(null);
  const [filtersData, setFiltersData] = useState<CourseFilters>({ search: "", page: 1, perPage: 12 });

  const { data, isLoading, refetch } = useCourses(filtersData);
  const courses = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page || 1,
    pageSize: data?.meta?.per_page || 12,
    total: data?.meta?.total || 0,
  }), [data]);

  const { create, update, destroy, isLoading: isMutating } = useCoursesMutations();
  const form = useForm<CourseFormData>({
    resolver: zodResolver(getCourseSchema(t)),
    defaultValues: { status: "active", level: "basic" },
  });

  const onSubmit = async (formData: CourseFormData) => {
    if (!selected) await create.mutateAsync(formData);
    else await update.mutateAsync({ id: selected.id, ...formData });
    setIsDialogOpen(false);
    form.reset();
    setSelected(null);
  };

  const handleEdit = (c: CourseResource) => {
    setSelected(c);
    setIsDialogOpen(true);
    form.reset({ name: c.attributes.name, description: c.attributes.description, level: c.attributes.level, status: c.attributes.status, church_id: c.attributes.church_id });
  };

  const filters = [
    {
      key: "level",
      label: t("schools.table.level"),
      onChange: (v: string) => handleGenericFilterChange("level", v === "all" ? undefined : v, setFiltersData),
      value: filtersData.level ?? "all",
      options: [{ label: t("schools.filters.all_levels"), value: "all" }, { label: t("schools.levels.basic"), value: "basic" }, { label: t("schools.levels.intermediate"), value: "intermediate" }, { label: t("schools.levels.advanced"), value: "advanced" }],
    },
    {
      key: "status",
      label: t("schools.table.status"),
      onChange: (v: string) => handleGenericFilterChange("status", v === "all" ? undefined : v, setFiltersData),
      value: filtersData.status ?? "all",
      options: [{ label: t("schools.filters.all_statuses"), value: "all" }, { label: t("schools.status.active"), value: "active" }, { label: t("schools.status.inactive"), value: "inactive" }],
    },
  ];

  return (
    <div className="space-y-6">
      <CourseStats courses={courses} totalCount={pagination.total} isLoading={isLoading} />
      <div className="flex items-center justify-between gap-2">
        <CourseFormDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} form={form} onSubmit={onSubmit} selected={selected} onReset={() => { setSelected(null); form.reset({ status: "active", level: "basic" }); }} />
        <div className="flex items-center rounded-lg border bg-muted/40 p-0.5">
          <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="sm" onClick={() => setViewMode("grid")} className="size-8 p-0"><LayoutGrid className="size-4" /></Button>
          <Button variant={viewMode === "table" ? "secondary" : "ghost"} size="sm" onClick={() => setViewMode("table")} className="size-8 p-0"><List className="size-4" /></Button>
        </div>
      </div>
      {viewMode === "grid" ? (
        <CoursesGridView courses={courses} isLoading={isLoading || isMutating} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onSelect={(c) => router.push(`/${locale}/schools-training/${c.id}`)} />
      ) : (
        <CoursesTableView courses={courses} isLoading={isLoading || isMutating} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} filters={filters} pagination={pagination} onPageChange={(p) => handleGenericFilterChange("page", p, setFiltersData)} onPageSizeChange={(s) => handleGenericFilterChange("perPage", s, setFiltersData)} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onRefresh={refetch} />
      )}
    </div>
  );
}
