"use client"

import {useEffect, useMemo, useState} from "react"
import {useParams, useRouter} from "next/navigation"
import {useBreadcrumbs} from "@/context/BreadcrumbContext"
import {useToast} from "@/hooks/use-toast"
import {apiClient} from "@/lib/api-client"
import {Form} from "@/components/ui/form"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {BookOpenCheck, ChevronLeft, GraduationCap, ListPlus, Users as UsersIcon, Edit, Trash2, X} from "lucide-react"
import {courseLessonSchema, CourseLessonFormData, courseEnrollmentSchema, CourseEnrollmentFormData} from "@/lib/validations"
import LoadingSpinner from "@/components/loading-spinner";
import {Checkbox} from "@/components/ui/checkbox";

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const courseId = Number(params.id)
  const {setBreadcrumbs} = useBreadcrumbs()
  const {toast} = useToast()

  const [courseDetails, setCourseDetails] = useState<{course:any, lessons:any[]} | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [membersOptions, setMembersOptions] = useState<any[]>([])
  const [selectedEnrollment, setSelectedEnrollment] = useState<any | null>(null)
  const [progressLessons, setProgressLessons] = useState<any[] | null>(null)
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null)
  const [loadingProgress, setLoadingProgress] = useState<boolean>(false)

  const lessonForm = useForm<CourseLessonFormData>({
    resolver: zodResolver(courseLessonSchema),
    defaultValues: { title: "", content: "", order: undefined, durationMinutes: undefined, isPublished: true }
  })

  const enrollForm = useForm<CourseEnrollmentFormData>({
    resolver: zodResolver(courseEnrollmentSchema),
    defaultValues: { memberId: 0 }
  })

  useEffect(() => {
    if (!Number.isFinite(courseId)) {
      toast({title: "Curso inválido", description: "El identificador del curso no es válido", variant: "destructive"})
      router.push("/schools-training")
      return
    }
    loadAll()
  }, [courseId])

  async function loadAll() {
    try {
      setLoading(true)
      const res = await apiClient.courses.getById(courseId)
      const data = (res as any).data?.data || (res as any).data
      setCourseDetails(data)

      // Breadcrumbs
      const title = data?.course?.title || `Curso #${courseId}`
      setBreadcrumbs([
        { label: "Escuelas y formación", href: "/schools-training" },
        { label: title },
      ])

      // Enrollments
      const enr = await apiClient.courses.getEnrollments(courseId)
      const enrollData = (enr as any).data?.data || (enr as any).data || []
      setEnrollments(Array.isArray(enrollData) ? enrollData : [])

      // Members options
      const fieldRes = await apiClient.fields.members({ page: '1', perPage: '200', status: 'activo' })
      const membersData = (fieldRes as any).data?.data || (fieldRes as any).data || []
      setMembersOptions(membersData)
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudieron cargar los detalles del curso', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const saveLesson = async (data: CourseLessonFormData) => {
    try {
      if (editingLessonId) {
        await apiClient.courses.updateLesson(courseId, editingLessonId, data)
        toast({ title: 'Lección actualizada' })
      } else {
        await apiClient.courses.addLesson(courseId, data)
        toast({ title: 'Lección agregada' })
      }
      await loadAll()
      lessonForm.reset({ title: '', content: '', order: undefined, durationMinutes: undefined, isPublished: true })
      setEditingLessonId(null)
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudo guardar la lección', variant: 'destructive' })
    }
  }

  const startEditLesson = (lesson: any) => {
    setEditingLessonId(lesson.id)
    lessonForm.reset({
      title: lesson.title ?? '',
      content: lesson.content ?? '',
      order: lesson.order ?? undefined,
      durationMinutes: lesson.durationMinutes ?? undefined,
      isPublished: lesson.isPublished ?? true,
    })
  }

  const cancelEditLesson = () => {
    setEditingLessonId(null)
    lessonForm.reset({ title: '', content: '', order: undefined, durationMinutes: undefined, isPublished: true })
  }

  const deleteEnrollment = async (enrollmentId: number) => {
    try {
      if (typeof window !== 'undefined' && !confirm('¿Eliminar esta inscripción?')) return
      await apiClient.courses.deleteEnrollment(courseId, enrollmentId)
      toast({ title: 'Inscripción eliminada', variant: 'destructive' })
      if (selectedEnrollment?.enrollmentId === enrollmentId) {
        setSelectedEnrollment(null)
        setProgressLessons(null)
      }
      await loadAll()
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudo eliminar la inscripción', variant: 'destructive' })
    }
  }

  const enrollMember = async (data: CourseEnrollmentFormData) => {
    try {
      await apiClient.courses.enroll(courseId, data.memberId)
      toast({ title: 'Miembro inscrito' })
      await loadAll()
      enrollForm.reset({ memberId: 0 })
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudo inscribir el miembro', variant: 'destructive' })
    }
  }

  const selectEnrollment = async (enrollment: any) => {
    setSelectedEnrollment(enrollment)
    try {
      const res = await apiClient.courses.getProgress(courseId, enrollment.memberId)
      const payload = (res as any).data?.data || (res as any).data
      setProgressLessons(payload?.lessons || [])
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudo cargar el progreso', variant: 'destructive' })
    }
  }


  const toggleLesson = async (lessonId: number, completed: boolean) => {
    if (!selectedEnrollment) return
    setLoadingProgress(true)
    try {
      await apiClient.courses.updateProgress(courseId, {
        enrollmentId: selectedEnrollment.enrollmentId,
        lessonId,
        completed,
      })
      setProgressLessons((prev) => (prev || []).map(l => l.id === lessonId ? { ...l, completed } : l))
      const enr = await apiClient.courses.getEnrollments(courseId)
      const enrollData = (enr as any).data?.data || (enr as any).data || []
      setEnrollments(Array.isArray(enrollData) ? enrollData : [])
    } catch (e) {
      toast({ title: 'Error', description: 'No se pudo actualizar el progreso', variant: 'destructive' })
    } finally {
      setLoadingProgress(false)
    }
  }

  if (loading) {
    return (
     <LoadingSpinner title="Detalle del curso" />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" className="mb-2" size="sm" onClick={()=>router.push('/schools-training')}>
            <ChevronLeft className="mr-1 h-4 w-4"/> Volver
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{courseDetails?.course?.title || `Curso #${courseId}`}</h1>
          </div>
          {courseDetails?.course?.description && (
            <p className="text-muted-foreground mt-1">{courseDetails.course.description}</p>
          )}
        </div>
        <Button variant="outline" onClick={loadAll}><GraduationCap className="mr-2 h-4 w-4"/> Refrescar</Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Lessons */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold flex items-center"><ListPlus className="h-4 w-4 mr-2"/>Lecciones</h3>
          </div>
          <div className="space-y-2 mb-4">
            {(courseDetails?.lessons || []).length === 0 && <p className="text-sm text-muted-foreground">Sin lecciones.</p>}
            {(courseDetails?.lessons || []).map((l:any)=> (
              <div key={l.id} className="p-3 border rounded-md">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{l.order ? `${l.order}. `: ''}{l.title}</div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={()=>startEditLesson(l)} aria-label="Editar lección">
                      <Edit className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Form {...lessonForm}>
            <form onSubmit={lessonForm.handleSubmit(saveLesson)} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{editingLessonId ? 'Editar lección' : 'Agregar lección'}</h4>
                {editingLessonId && (
                  <Button type="button" variant="outline" size="sm" onClick={cancelEditLesson}>
                    <X className="h-4 w-4 mr-1"/>Cancelar edición
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label>Título</Label>
                <Input {...lessonForm.register('title')} />
              </div>
              <div className="space-y-2">
                <Label>Contenido</Label>
                <Textarea {...lessonForm.register('content')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Orden</Label>
                  <Input type="number" {...lessonForm.register('order', { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" {...lessonForm.register('durationMinutes', { valueAsNumber: true })} />
                </div>
              </div>
              <Button type="submit" disabled={lessonForm.formState.isSubmitting}>
                <BookOpenCheck className="mr-2 h-4 w-4"/>{editingLessonId ? 'Guardar cambios' : 'Agregar Lección'}
              </Button>
            </form>
          </Form>
        </div>

        {/* Enrollments */}
        <div>
          <h3 className="font-semibold mb-2 flex items-center"><UsersIcon className="h-4 w-4 mr-2"/>Inscripciones</h3>
          <Form {...enrollForm}>
            <form onSubmit={enrollForm.handleSubmit(enrollMember)} className="space-y-3">
              <div className="space-y-2">
                <Label>Miembro</Label>
                <Select
                  value={enrollForm.watch('memberId') ? String(enrollForm.watch('memberId')) : ''}
                  onValueChange={(v)=>enrollForm.setValue('memberId', Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar miembro" />
                  </SelectTrigger>
                  <SelectContent>
                    {membersOptions.map((m:any)=> (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.fullName ? m.fullName : `${m.firstName ?? ''} ${m.lastName ?? ''}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={enrollForm.formState.isSubmitting}>Inscribir</Button>
            </form>
          </Form>
          <div className="mt-4 space-y-3">
            {enrollments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay inscripciones.</p>
            ) : (
              <div className="space-y-2">
                {enrollments.map((e:any)=> (
                  <div
                    key={e.enrollmentId}
                    className={`p-3 border rounded-md cursor-pointer ${selectedEnrollment?.enrollmentId===e.enrollmentId? 'bg-muted':''}`}
                    onClick={()=>selectEnrollment(e)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{e.firstName} {e.lastName}</div>
                        <div className="text-xs text-muted-foreground">Estado: {e.status}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-sm">{e.progress}%</div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Eliminar inscripción"
                          onClick={(ev)=>{ev.stopPropagation(); deleteEnrollment(e.enrollmentId)}}
                        >
                          <Trash2 className="h-4 w-4"/>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {selectedEnrollment && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Progreso de {selectedEnrollment.firstName} {selectedEnrollment.lastName}</h4>
                {(!progressLessons || progressLessons.length === 0) ? (
                  <p className="text-sm text-muted-foreground">Sin lecciones.</p>
                ) : (
                  <div className="space-y-2">
                    {progressLessons.map((l:any)=> (
                      <Label key={l.id} className="hover:bg-accent/50 flex items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-green-600 has-[[aria-checked=true]]:bg-green-50 dark:has-[[aria-checked=true]]:border-green-900 dark:has-[[aria-checked=true]]:bg-green-950">
                        <Checkbox
                          id="toggle-2"
                          checked={!!l.completed}
                          onCheckedChange={(checked)=>toggleLesson(l.id, checked as boolean)}
                          aria-checked={l.completed}
                          disabled={loadingProgress}
                          className="data-[state=checked]:border-green-600 data-[state=checked]:bg-green-600 data-[state=checked]:text-white dark:data-[state=checked]:border-green-700 dark:data-[state=checked]:bg-green-700"
                        />
                        <div className="grid gap-1.5 font-normal">
                          <p className="text-sm leading-none font-medium">
                            <span>{l.order ? `${l.order}. `: ''}{l.title}</span>
                          </p>
                        </div>
                      </Label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
