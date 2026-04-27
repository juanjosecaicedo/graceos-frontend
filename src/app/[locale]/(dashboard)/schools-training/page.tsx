"use client"

import {useEffect, useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {DataTable, type DataTableFilter} from "@/components/data-table";
import type {ColumnDef} from "@tanstack/react-table";
import {apiClient} from "@/lib/api-client";
import {useToast} from "@/hooks/use-toast";
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog";
import {Form} from "@/components/ui/form";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {courseSchema, type CourseFormData} from "@/lib/validations";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Textarea} from "@/components/ui/textarea";
import {Plus, GraduationCap} from "lucide-react";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import ChurchField from "@/components/forms/ChurchField";

function CourseContent() {
  const {setBreadcrumbs} = useBreadcrumbs()
  const {toast} = useToast()
  const router = useRouter()
  const {hasPermission} = usePermissions()

  // state
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [isCourseDialogOpen, setIsCourseDialogOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null)

  // filters
  const [filterLevel, setFilterLevel] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  // forms
  const courseForm = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: { title: "", description: "", level: "basico", status: "borrador" }
  })


  useEffect(() => {
    setBreadcrumbs([{ label: "Escuelas y formación" }])
    loadCourses()
  }, [])

  async function loadCourses() {
    try {
      setLoading(true)
      const res = await apiClient.courses.getAll({ page: 1, perPage: 50 })
      setCourses(res.data || [])
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudieron cargar los cursos', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }


  const columns: ColumnDef<any>[] = useMemo(() => ([
    {
      accessorKey: 'title',
      header: 'Curso',
      cell: ({row}) => {
        const c = row.original
        return (
          <div>
            <div className="font-medium">{c.title}</div>
            {c.description && <div className="text-sm text-muted-foreground line-clamp-1">{c.description}</div>}
          </div>
        )
      }
    },
    {
      accessorKey: 'level',
      header: 'Nivel',
      cell: ({row}) => levelLabel(row.original.level)
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({row}) => statusLabel(row.original.status)
    },
    {
      accessorKey: 'lessonsCount',
      header: 'Lecciones',
    },
    {
      accessorKey: 'enrollmentsCount',
      header: 'Inscritos',
    },
    {
      accessorKey: 'createdAt',
      header: 'Creado',
    },
  ]), [])

  const filters: DataTableFilter[] = [
    {
      key: 'level',
      label: 'Filtrar por nivel',
      value: filterLevel,
      onChange: setFilterLevel,
      options: [
        { label: 'Todos', value: 'all' },
        { label: 'Básico', value: 'basico' },
        { label: 'Intermedio', value: 'intermedio' },
        { label: 'Avanzado', value: 'avanzado' },
      ]
    },
    {
      key: 'status',
      label: 'Filtrar por estado',
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        { label: 'Todos', value: 'all' },
        { label: 'Borrador', value: 'borrador' },
        { label: 'Publicado', value: 'publicado' },
        { label: 'Archivado', value: 'archivado' },
      ]
    }
  ]

  const filtered = courses.filter(c =>
    (filterLevel === 'all' || c.level === filterLevel) &&
    (filterStatus === 'all' || c.status === filterStatus)
  )

  const levelLabel = (lvl: string) => ({ basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' } as any)[lvl] || lvl
  const statusLabel = (st: string) => ({ borrador: 'Borrador', publicado: 'Publicado', archivado: 'Archivado' } as any)[st] || st

  const handleCreateOrUpdate = async (data: CourseFormData) => {
    try {
      if (selectedCourse) {
        await apiClient.courses.update(selectedCourse.id, data)
        toast({ title: 'Curso actualizado', description: 'El curso fue actualizado correctamente.' })
      } else {
        await apiClient.courses.create(data)
        toast({ title: 'Curso creado', description: 'El curso fue creado correctamente.' })
      }
      setIsCourseDialogOpen(false)
      setSelectedCourse(null)
      courseForm.reset({ title: '', description: '', level: 'basico', status: 'borrador' })
      await loadCourses()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Error al guardar el curso', variant: 'destructive' })
    }
  }

  const handleEdit = (course: any) => {
    setSelectedCourse(course)
    courseForm.reset({ title: course.title, description: course.description || '', level: course.level, status: course.status })
    setIsCourseDialogOpen(true)
  }

  const handleDelete = async (id: number| string) => {
    try {
      await apiClient.courses.delete(id)
      toast({ title: 'Curso eliminado', description: 'Se eliminó el curso.', variant: 'destructive' })
      await loadCourses()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'No se pudo eliminar', variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Escuelas y formación</h1>
          <p className="text-muted-foreground">Gestiona cursos y asigna participantes.</p>
        </div>
        <Dialog open={isCourseDialogOpen} onOpenChange={(o)=>{setIsCourseDialogOpen(o); if(!o){setSelectedCourse(null);}}}>
          <DialogTrigger asChild>
            <Button onClick={()=>{ setSelectedCourse(null); courseForm.reset({ title:'', description:'', level: 'basico', status: 'borrador' }) }}>
              <Plus className="mr-2 h-4 w-4"/> Nuevo Curso
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedCourse ? 'Editar Curso' : 'Nuevo Curso'}</DialogTitle>
              <DialogDescription>Define la información del curso de formación.</DialogDescription>
            </DialogHeader>
            <Form {...courseForm}>
              <form onSubmit={courseForm.handleSubmit(handleCreateOrUpdate)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input id="title" {...courseForm.register('title')} />
                  {courseForm.formState.errors.title && (<p className="text-sm text-red-500">{courseForm.formState.errors.title.message}</p>)}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea id="description" {...courseForm.register('description')} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nivel</Label>
                    <Select value={courseForm.watch('level')} onValueChange={(v)=>courseForm.setValue('level', v as any)}>
                      <SelectTrigger><SelectValue placeholder="Seleccionar nivel"/></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basico">Básico</SelectItem>
                        <SelectItem value="intermedio">Intermedio</SelectItem>
                        <SelectItem value="avanzado">Avanzado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Estado</Label>
                    <Select value={courseForm.watch('status')} onValueChange={(v)=>courseForm.setValue('status', v as any)}>
                      <SelectTrigger><SelectValue placeholder="Seleccionar estado"/></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="borrador">Borrador</SelectItem>
                        <SelectItem value="publicado">Publicado</SelectItem>
                        <SelectItem value="archivado">Archivado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <ChurchField form={courseForm} name="churchId" label="Iglesia" />
                </div>
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={courseForm.formState.isSubmitting}
                  >{selectedCourse ? 'Actualizar' : 'Crear'}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchKey="title"
        searchPlaceholder="Buscar cursos..."
        filters={filters}
        loading={loading}
        onEdit={hasPermission('edit_courses') ? handleEdit: undefined}
        onDelete={hasPermission('delete_courses')? handleDelete: undefined}
        onRowClick={(row)=>router.push(`/schools-training/${row.id}`)}
        onRefresh={loadCourses}
        emptyMessage="No se encontraron cursos."
        toolbar={
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadCourses}><GraduationCap className="mr-2 h-4 w-4"/>Refrescar</Button>
          </div>
        }
      />
    </div>
  )
}

export default function Page() {
  return (
    <PermissionGuard permissions={['view_courses']}>
      <CourseContent />
    </PermissionGuard>
  )
}
