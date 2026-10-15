'use client'

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { handleGenericFilterChange } from "@/lib/utils"
import { DataTable, DataTableFilter } from "@/components/data-table"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { courseSchema, CourseFormData } from "@/modules/schools-training/validations"
import { CourseFilters, CourseResource } from "@/modules/schools-training/types"
import { useCourses } from "../hooks/useCoursesQueries"
import { useCoursesMutations } from "../hooks/useCoursesMutations"
import { courseColumns } from "./course-columns"
import { CourseFormDialog } from "./course-form-dialog"
import { CourseStats } from "./course-stats"
import { CourseCard } from "./course-card"
import { useTranslation } from "@/context/i18n-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LayoutGrid, List, Search, GraduationCap, RefreshCw } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

export default function CoursesContent() {
  const router = useRouter()
  const { locale } = useTranslation()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_courses')
  const canDelete = hasPermission('delete_courses')

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<CourseResource | null>(null)

  const [filtersData, setFiltersData] = useState<CourseFilters>({
    search: '',
    page: 1,
    perPage: 12,
  })

  const { data, isLoading, refetch } = useCourses(filtersData)
  const courses = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.meta?.current_page || 1,
    pageSize: data?.meta?.per_page || 12,
    total: data?.meta?.total || 0,
  }), [data])

  const { create, update, destroy, isLoading: isMutationLoading } = useCoursesMutations()

  const filters: DataTableFilter[] = [
    {
      key: 'level',
      label: 'Nivel',
      onChange: (value) => {
        handleGenericFilterChange('level', value === 'all' ? undefined : value, setFiltersData)
      },
      value: filtersData.level ?? 'all',
      options: [
        { label: 'Todos los Niveles', value: 'all' },
        { label: 'Básico', value: 'basic' },
        { label: 'Intermedio', value: 'intermediate' },
      ],
    },
    {
      key: 'status',
      label: 'Estado',
      onChange: (value) => {
        handleGenericFilterChange('status', value === 'all' ? undefined : value, setFiltersData);
      },
      value: filtersData.status ?? 'all',
      options: [
        { label: 'Todos los Estados', value: 'all' },
        { label: 'Activo', value: 'active' },
        { label: 'Inactivo', value: 'inactive' },
      ],
    },
  ]

  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
  })

  const onSubmit = async (formData: CourseFormData) => {
    if (!selected) {
      await create.mutateAsync(formData)
    } else {
      await update.mutateAsync({ id: selected.id, ...formData })
    }
    setIsDialogOpen(false)
    form.reset()
    setSelected(null)
  }

  const handleEdit = (course: CourseResource) => {
    setSelected(course)
    setIsDialogOpen(true)
    form.reset({
      name: course.attributes.name,
      description: course.attributes.description ?? '',
      level: course.attributes.level,
      status: course.attributes.status,
      church_id: course.attributes.church_id,
    })
  }

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id)
  }

  const handleReset = () => {
    setSelected(null)
    form.reset({})
  }

  const handleCourseSelect = (course: CourseResource) => {
    router.push(`/${locale}/schools-training/${course.id}`)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Metrics Cards */}
      <CourseStats courses={courses} totalCount={pagination.total} isLoading={isLoading} />

      {/* Grid vs Table Controls & View Switcher Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-card p-4 rounded-xl border border-border/60 shadow-sm">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre..."
              value={filtersData.search || ''}
              onChange={(e) => handleGenericFilterChange('search', e.target.value, setFiltersData)}
              className="pl-9 bg-background"
            />
          </div>

          <Select
            value={filtersData.level ?? 'all'}
            onValueChange={(val) => handleGenericFilterChange('level', val === 'all' ? undefined : val, setFiltersData)}
          >
            <SelectTrigger className="w-[150px] hidden sm:flex bg-background">
              <SelectValue placeholder="Nivel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los Niveles</SelectItem>
              <SelectItem value="basic">Básico</SelectItem>
              <SelectItem value="intermediate">Intermedio</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filtersData.status ?? 'all'}
            onValueChange={(val) => handleGenericFilterChange('status', val === 'all' ? undefined : val, setFiltersData)}
          >
            <SelectTrigger className="w-[150px] hidden md:flex bg-background">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los Estados</SelectItem>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Button variant="outline" size="icon" onClick={() => refetch()} title="Refrescar">
            <RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>

          {/* View Toggle */}
          <div className="flex items-center bg-muted p-1 rounded-lg border">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2.5 gap-1.5 text-xs font-medium"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="size-3.5" />
              Mosaico
            </Button>
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 px-2.5 gap-1.5 text-xs font-medium"
              onClick={() => setViewMode('table')}
            >
              <List className="size-3.5" />
              Tabla
            </Button>
          </div>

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
        </div>
      </div>

      {/* Main Content Area: Grid View or Table View */}
      {viewMode === 'grid' ? (
        isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 border rounded-xl p-4 flex flex-col justify-between space-y-3">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center border border-dashed rounded-xl bg-card/50 flex flex-col items-center justify-center space-y-3">
            <div className="p-4 rounded-full bg-primary/10 text-primary">
              <GraduationCap className="size-8" />
            </div>
            <h3 className="text-lg font-semibold">No se encontraron cursos</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Intenta ajustar los filtros de búsqueda o crea un nuevo curso para comenzar.
            </p>
            <PermissionGuard permissions={["create_courses"]}>
              <Button onClick={() => { setSelected(null); form.reset({}); setIsDialogOpen(true); }}>
                Crear Primer Curso
              </Button>
            </PermissionGuard>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onEdit={canEdit ? handleEdit : undefined}
                onDelete={canDelete ? handleDelete : undefined}
                onSelect={handleCourseSelect}
              />
            ))}
          </div>
        )
      ) : (
        <DataTable
          columns={courseColumns}
          data={courses}
          searchKey="attributes.name"
          searchPlaceholder="Buscar por nombre..."
          filters={filters}
          loading={isLoading || isMutationLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          onRefresh={refetch}
          onRowClick={handleCourseSelect}
          pagination={{
            ...pagination,
            onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
            onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFiltersData),
          }}
          onChangeChurch={(churchId) => handleGenericFilterChange('church_id', churchId, setFiltersData)}
          enableSelection={false}
          enableSorting={true}
          emptyMessage="No se encontraron cursos."
          showConfirmOnDelete={true}
        />
      )}
    </div>
  )
}
