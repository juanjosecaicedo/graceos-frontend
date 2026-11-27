"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCourseSchema, CourseFormData } from "@/modules/schools-training/validations";
import { CourseFilters, CourseResource, CourseSortOption } from "@/modules/schools-training/types";
import { useCourses } from "../hooks/useCoursesQueries";
import { useCoursesMutations } from "../hooks/useCoursesMutations";
import { useCoursesCatalogMetrics } from "../hooks/useCoursesCatalogMetrics";
import { CourseFormDialog } from "./course-form-dialog";
import { CoursesStudentsDialog } from "./courses-students-dialog";
import { CourseStats } from "./course-stats";
import { CoursesToolbar } from "./courses-toolbar";
import { CoursesGridView } from "./courses-grid-view";
import { CoursesTableView } from "./courses-table-view";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

const COURSES_TABLE_SCHEMA = {
  level: { type: "string", defaultValue: "all", allowedValues: ["all", "basic", "intermediate", "advanced"] },
  status: { type: "string", defaultValue: "all", allowedValues: ["all", "active", "inactive"] },
} as const;

interface CoursesContentProps {
  isDialogOpen?: boolean;
  onDialogOpenChange?: (open: boolean) => void;
  isStudentsOpen?: boolean;
  onStudentsOpenChange?: (open: boolean) => void;
}

export default function CoursesContent({
  isDialogOpen: controlledOpen,
  onDialogOpenChange: setControlledOpen,
  isStudentsOpen = false,
  onStudentsOpenChange,
}: CoursesContentProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [sortBy, setSortBy] = useState<CourseSortOption>("recent");
  const [internalOpen, setInternalOpen] = useState(false);
  const [selected, setSelected] = useState<CourseResource | null>(null);
  const isDialogOpen = controlledOpen ?? internalOpen;
  const setIsDialogOpen = setControlledOpen ?? setInternalOpen;

  const urlState = useTableUrlState({ schema: COURSES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 12, allowedPageSizes: [5, 10, 12, 25, 50] });
  const filtersData: CourseFilters = useMemo(() => ({
    search: urlState.search, page: urlState.page, perPage: urlState.perPage,
    level: urlState.filters.level === "all" ? undefined : urlState.filters.level,
    status: urlState.filters.status === "all" ? undefined : urlState.filters.status,
  }), [urlState.search, urlState.page, urlState.perPage, urlState.filters.level, urlState.filters.status]);

  const { data, isLoading, refetch } = useCourses(filtersData);
  const { data: allCatalogData } = useCourses({ perPage: 200 });
  const rawCourses = useMemo(() => data?.data || [], [data]);
  const allCatalogCourses = useMemo(() => allCatalogData?.data || rawCourses, [allCatalogData, rawCourses]);
  const { byCourse, globalMetrics } = useCoursesCatalogMetrics(allCatalogCourses, allCatalogData?.meta?.total ?? data?.meta?.total);

  const courses = useMemo(() => [...rawCourses].sort((a, b) => {
    if (sortBy === "name") return a.attributes.name.localeCompare(b.attributes.name);
    if (sortBy === "students") return (byCourse[String(b.id)]?.studentsCount || 0) - (byCourse[String(a.id)]?.studentsCount || 0);
    if (sortBy === "completion") return (byCourse[String(b.id)]?.avgCompletion || 0) - (byCourse[String(a.id)]?.avgCompletion || 0);
    return new Date(b.attributes.updated_at).getTime() - new Date(a.attributes.updated_at).getTime();
  }), [rawCourses, sortBy, byCourse]);

  const { create, update, destroy, isLoading: isMutating } = useCoursesMutations();
  const form = useForm<CourseFormData>({ resolver: zodResolver(getCourseSchema(t)), defaultValues: { status: "active", level: "basic", is_public_to_members: true, is_under_construction: false, thumbnail_file_id: null, tutor_ids: [] } });

  const handleOpenCreate = () => {
    setSelected(null);
    form.reset({ name: "", description: "", status: "active", level: "basic", is_public_to_members: true, is_under_construction: false, thumbnail_file_id: null, tutor_ids: [] });
    setIsDialogOpen(true);
  };

  const handleEdit = (c: CourseResource) => {
    setSelected(c);
    const { name, description, level, status, is_public_to_members, is_under_construction, thumbnail_file_id, church_id, tutor_ids } = c.attributes;
    form.reset({ name, description, level, status, is_public_to_members: is_public_to_members ?? true, is_under_construction: is_under_construction ?? false, thumbnail_file_id: thumbnail_file_id ?? null, church_id, tutor_ids: tutor_ids ?? [] });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <CourseStats metrics={globalMetrics} isLoading={isLoading} />
      <CoursesToolbar search={urlState.search} onSearchChange={urlState.setSearch} selectedLevel={urlState.filters.level} onLevelChange={(v) => urlState.setFilter("level", v)} levelCounts={{ all: globalMetrics.totalCourses, basic: globalMetrics.basicCourses, intermediate: globalMetrics.intermediateCourses, advanced: globalMetrics.advancedCourses }} sortBy={sortBy} onSortChange={setSortBy} viewMode={viewMode} onViewModeChange={setViewMode} />
      <CourseFormDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} form={form} onSubmit={async (fd) => { if (!selected) await create.mutateAsync(fd); else await update.mutateAsync({ id: selected.id, ...fd }); setIsDialogOpen(false); setSelected(null); }} selected={selected} onReset={handleOpenCreate} hideTrigger />
      {onStudentsOpenChange && <CoursesStudentsDialog isOpen={isStudentsOpen} onOpenChange={onStudentsOpenChange} />}
      {viewMode === "grid" ? (
        <CoursesGridView courses={courses} metricsByCourse={byCourse} isLoading={isLoading || isMutating} canCreate={hasPermission(PERMISSIONS.COURSES.CREATE)} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} onCreate={handleOpenCreate} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onSelect={(c) => router.push(`/${locale}/schools-training/${c.id}`)} />
      ) : (
        <CoursesTableView courses={courses} isLoading={isLoading || isMutating} canEdit={hasPermission(PERMISSIONS.COURSES.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSES.DELETE)} searchValue={urlState.search} onSearchChange={urlState.setSearch} onResetFilters={urlState.resetFilters} filters={[]} pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total || 0 }} onPageChange={urlState.setPage} onPageSizeChange={urlState.setPageSize} onEdit={handleEdit} onDelete={(id) => destroy.mutate(id)} onRefresh={refetch} />
      )}
    </div>
  );
}
