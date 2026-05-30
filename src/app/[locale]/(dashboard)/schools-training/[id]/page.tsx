"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useToast } from "@/hooks/use-toast"
import { Form } from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronDown, ChevronUp, GraduationCap, ListPlus, Users as UsersIcon, Edit, Trash2, X } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { lessonSchema, LessonFormData } from "@/modules/schools-training/validations"
import LoadingSpinner from "@/components/loading-spinner"
import { useTranslation } from "@/context/i18n-context"

interface Member {
  id: number
  full_name: string
  first_name: string
  last_name: string
  color: string
}

interface LessonAttrs {
  name: string
  content: string | null
  order: number
  duration_minutes: number
  is_published: boolean
  video_url: string | null
  course_id: number
}

interface EnrollmentAttrs {
  enrolled_at: string
  status: string
  progress: string
  completed_at: string | null
  course_id: number
  member_id: number
  member?: {
    data: {
      first_name?: string
      last_name?: string
      email?: string
    }
  }
}

interface LessonProgressAttrs {
  enrollment_id: number
  lesson_id: number
  completed: boolean
  completed_at: string | null
}

interface ApiResource<T> {
  id: string
  type: string
  attributes: T
}

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { locale } = useTranslation()
  const courseId = Number(params.id)
  const { setBreadcrumbs } = useBreadcrumbs()
  const { toast } = useToast()

  const [course, setCourse] = useState<ApiResource<any> | null>(null)
  const [lessons, setLessons] = useState<ApiResource<LessonAttrs>[]>([])
  const [enrollments, setEnrollments] = useState<ApiResource<EnrollmentAttrs>[]>([])
  const [membersOptions, setMembersOptions] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null)
  const [enrollMemberId, setEnrollMemberId] = useState<number>(0)
  const [enrolling, setEnrolling] = useState(false)
  const [expandedEnrollmentId, setExpandedEnrollmentId] = useState<string | null>(null)
  const [lessonProgress, setLessonProgress] = useState<Record<string, ApiResource<LessonProgressAttrs>[]>>({})
  const [savingLesson, setSavingLesson] = useState<Set<string>>(new Set())

  const lessonForm = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { name: "", content: "", order: undefined as any, duration_minutes: undefined as any, is_published: true },
  })

  useEffect(() => {
    if (!Number.isFinite(courseId)) {
      toast({ title: "Curso inválido", description: "El identificador del curso no es válido", variant: "destructive" })
      router.push(`/${locale}/schools-training`)
      return
    }
    loadAll()
  }, [courseId])

  async function loadAll() {
    try {
      setLoading(true)

      // Cargar el curso primero para obtener church_id
      const courseRes = await fetch(`/api/courses/${courseId}`).then(r => r.json())
      const courseData: ApiResource<any> = courseRes?.data ?? null
      setCourse(courseData)

      const churchId: number | undefined = courseData?.attributes?.church_id

      // Cargar el resto en paralelo, filtrando miembros por la iglesia del curso
      const membersUrl = churchId
        ? `/api/members/field?churchId=${churchId}`
        : `/api/members/field`

      const [lessonsRes, enrollmentsRes, membersRes] = await Promise.all([
        fetch(`/api/courses/${courseId}/lessons`).then(r => r.json()),
        fetch(`/api/courses/${courseId}/enrollments`).then(r => r.json()),
        fetch(membersUrl).then(r => r.json()),
      ])

      const lessonsData: ApiResource<LessonAttrs>[] = lessonsRes?.data ?? []
      setLessons(lessonsData)

      const enrollmentsData: ApiResource<EnrollmentAttrs>[] = enrollmentsRes?.data ?? []
      setEnrollments(enrollmentsData)

      const membersData: Member[] = membersRes?.data ?? []
      setMembersOptions(membersData)

      setBreadcrumbs([
        { label: "Escuelas y formación", href: "/schools-training" },
        { label: courseData?.attributes?.name ?? `Curso #${courseId}` },
      ])
    } catch {
      toast({ title: "Error", description: "No se pudieron cargar los detalles del curso", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  function getMemberName(member_id: number, embeddedMember?: EnrollmentAttrs["member"]): string {
    const d = embeddedMember?.data
    if (d?.first_name || d?.last_name) {
      return `${d.first_name ?? ""} ${d.last_name ?? ""}`.trim()
    }
    const m = membersOptions.find(m => m.id === member_id)
    if (!m) return `Miembro #${member_id}`
    return m.full_name || `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim()
  }

  async function loadLessonProgress(enrollmentId: string) {
    const res = await fetch(`/api/course-lesson-progress?enrollment_id=${enrollmentId}&per_page=100`).then(r => r.json())
    const records: ApiResource<LessonProgressAttrs>[] = res?.data ?? []
    setLessonProgress(prev => ({ ...prev, [enrollmentId]: records }))
  }

  async function reloadEnrollments() {
    const res = await fetch(`/api/courses/${courseId}/enrollments`).then(r => r.json())
    setEnrollments(res?.data ?? [])
  }

  async function toggleEnrollment(enrollmentId: string) {
    if (expandedEnrollmentId === enrollmentId) {
      setExpandedEnrollmentId(null)
    } else {
      setExpandedEnrollmentId(enrollmentId)
      if (!lessonProgress[enrollmentId]) {
        await loadLessonProgress(enrollmentId)
      }
    }
  }

  async function toggleLessonProgress(
    enrollmentId: number,
    lessonId: number,
    completed: boolean,
    existingRecord?: ApiResource<LessonProgressAttrs>
  ) {
    const saveKey = `${enrollmentId}-${lessonId}`
    setSavingLesson(prev => new Set(prev).add(saveKey))
    try {
      const payload = {
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString().split("T")[0],
      }
      if (completed) {
        const res = await fetch("/api/course-lesson-progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}))
          throw new Error(errData?.message ?? "Error al guardar el progreso")
        }
      } else if (existingRecord) {
        const res = await fetch(`/api/course-lesson-progress/${existingRecord.id}`, {
          method: "DELETE",
        })
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}))
          throw new Error(errData?.message ?? "Error al eliminar el progreso")
        }
      }

      // Recalculate progress and update the enrollment
      const progressRes = await fetch(`/api/course-lesson-progress?enrollment_id=${enrollmentId}&per_page=100`).then(r => r.json())
      const updatedRecords: ApiResource<LessonProgressAttrs>[] = progressRes?.data ?? []
      setLessonProgress(prev => ({ ...prev, [String(enrollmentId)]: updatedRecords }))

      await reloadEnrollments()
    } catch {
      toast({ title: "Error", description: "No se pudo guardar el progreso", variant: "destructive" })
    } finally {
      setSavingLesson(prev => { const s = new Set(prev); s.delete(saveKey); return s })
    }
  }

  const saveLesson = async (data: LessonFormData) => {
    try {
      if (editingLessonId) {
        const res = await fetch(`/api/courses/${courseId}/lessons/${editingLessonId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error("Error al actualizar la lección")
        toast({ title: "Lección actualizada" })
      } else {
        const res = await fetch(`/api/courses/${courseId}/lessons`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error("Error al agregar la lección")
        toast({ title: "Lección agregada" })
      }
      await loadAll()
      lessonForm.reset({ name: "", content: "", order: undefined as any, duration_minutes: undefined as any, is_published: true })
      setEditingLessonId(null)
    } catch {
      toast({ title: "Error", description: "No se pudo guardar la lección", variant: "destructive" })
    }
  }

  const startEditLesson = (lesson: ApiResource<LessonAttrs>) => {
    setEditingLessonId(lesson.id)
    lessonForm.reset({
      name: lesson.attributes.name,
      content: lesson.attributes.content ?? "",
      order: lesson.attributes.order,
      duration_minutes: lesson.attributes.duration_minutes,
      is_published: lesson.attributes.is_published,
      video_url: lesson.attributes.video_url ?? "",
      course_id: lesson.attributes.course_id,
    })
  }

  const cancelEditLesson = () => {
    setEditingLessonId(null)
    lessonForm.reset({ name: "", content: "", order: undefined as any, duration_minutes: undefined as any, is_published: true })
  }

  const enrollMember = async () => {
    if (!enrollMemberId) return
    try {
      setEnrolling(true)
      const res = await fetch(`/api/courses/${courseId}/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: enrollMemberId,
          enrolled_at: new Date().toISOString().split("T")[0],
          status: "active",
          progress: 0,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err?.message ?? "Error al inscribir")
      }
      toast({ title: "Miembro inscrito" })
      setEnrollMemberId(0)
      await loadAll()
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setEnrolling(false)
    }
  }

  const deleteEnrollment = async (enrollmentId: string) => {
    try {
      if (typeof window !== "undefined" && !confirm("¿Eliminar esta inscripción?")) return
      const res = await fetch(`/api/courses/${courseId}/enrollments/${enrollmentId}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Error al eliminar la inscripción")
      toast({ title: "Inscripción eliminada", variant: "destructive" })
      await loadAll()
    } catch {
      toast({ title: "Error", description: "No se pudo eliminar la inscripción", variant: "destructive" })
    }
  }

  if (loading) {
    return <LoadingSpinner title="Detalle del curso" />
  }

  const sortedLessons = [...lessons].sort((a, b) => a.attributes.order - b.attributes.order)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" className="mb-2" size="sm" onClick={() => router.push(`/${locale}/schools-training`)}>
            <ChevronLeft className="mr-1 h-4 w-4" /> Volver
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              {course?.attributes?.name ?? `Curso #${courseId}`}
            </h1>
          </div>
          {course?.attributes?.description && (
            <p className="text-muted-foreground mt-1">{course.attributes.description}</p>
          )}
        </div>
        <Button variant="outline" onClick={loadAll}>
          <GraduationCap className="mr-2 h-4 w-4" /> Refrescar
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Lessons */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold flex items-center">
              <ListPlus className="h-4 w-4 mr-2" />Lecciones
            </h3>
          </div>
          <div className="space-y-2 mb-4">
            {sortedLessons.length === 0 && (
              <p className="text-sm text-muted-foreground">Sin lecciones.</p>
            )}
            {sortedLessons.map((l) => (
              <div key={l.id} className="p-3 border rounded-md">
                <div className="flex items-center justify-between">
                  <div className="font-medium">
                    {l.attributes.order ? `${l.attributes.order}. ` : ""}{l.attributes.name}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => startEditLesson(l)} aria-label="Editar lección">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Form {...lessonForm}>
            <form onSubmit={lessonForm.handleSubmit(saveLesson)} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{editingLessonId ? "Editar lección" : "Agregar lección"}</h4>
                {editingLessonId && (
                  <Button type="button" variant="outline" size="sm" onClick={cancelEditLesson}>
                    <X className="h-4 w-4 mr-1" />Cancelar edición
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label>Título</Label>
                <Input {...lessonForm.register("name")} />
                {lessonForm.formState.errors.name && (
                  <p className="text-sm text-red-500">{lessonForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Contenido</Label>
                <Textarea {...lessonForm.register("content")} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Orden</Label>
                  <Input type="number" {...lessonForm.register("order", { valueAsNumber: true })} />
                  {lessonForm.formState.errors.order && (
                    <p className="text-sm text-red-500">{lessonForm.formState.errors.order.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" {...lessonForm.register("duration_minutes", { valueAsNumber: true })} />
                  {lessonForm.formState.errors.duration_minutes && (
                    <p className="text-sm text-red-500">{lessonForm.formState.errors.duration_minutes.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label>URL del video (opcional)</Label>
                <Input
                  type="url"
                  placeholder="https://youtube.com/..."
                  {...lessonForm.register("video_url")}
                />
                {lessonForm.formState.errors.video_url && (
                  <p className="text-sm text-red-500">{lessonForm.formState.errors.video_url.message}</p>
                )}
              </div>
              <Button type="submit" disabled={lessonForm.formState.isSubmitting}>
                <ListPlus className="mr-2 h-4 w-4" />
                {editingLessonId ? "Guardar cambios" : "Agregar Lección"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Enrollments */}
        <div>
          <h3 className="font-semibold mb-2 flex items-center">
            <UsersIcon className="h-4 w-4 mr-2" />Inscripciones
          </h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Miembro</Label>
              <Select
                value={enrollMemberId ? String(enrollMemberId) : ""}
                onValueChange={(v) => setEnrollMemberId(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar miembro" />
                </SelectTrigger>
                <SelectContent>
                  {membersOptions.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.full_name || `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={enrollMember} disabled={!enrollMemberId || enrolling}>
              {enrolling ? "Inscribiendo..." : "Inscribir"}
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {enrollments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay inscripciones.</p>
            ) : (
              enrollments.map((e) => (
                <div key={e.id} className="p-3 border rounded-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{getMemberName(e.attributes.member_id, e.attributes.member)}</div>
                      <div className="text-xs text-muted-foreground">
                        Estado: {e.attributes.status === "active" ? "activo" : "completado"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm">{e.attributes.progress}%</div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={expandedEnrollmentId === e.id ? "Ocultar progreso" : "Ver progreso por lección"}
                        onClick={() => toggleEnrollment(e.id)}
                      >
                        {expandedEnrollmentId === e.id
                          ? <ChevronUp className="h-4 w-4" />
                          : <ChevronDown className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Eliminar inscripción"
                        onClick={() => deleteEnrollment(e.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {expandedEnrollmentId === e.id && (
                    <div className="mt-3 border-t pt-3 space-y-2">
                      {sortedLessons.length === 0 ? (
                        <p className="text-xs text-muted-foreground">Este curso no tiene lecciones.</p>
                      ) : (
                        sortedLessons.map((l) => {
                          const progressRecord = lessonProgress[e.id]?.find(
                            p => p.attributes.lesson_id === Number(l.id)
                          )
                          const isCompleted = progressRecord?.attributes.completed ?? false
                          const saveKey = `${e.id}-${l.id}`
                          return (
                            <div key={l.id} className="flex items-center gap-2">
                              <Checkbox
                                id={`prog-${e.id}-${l.id}`}
                                checked={isCompleted}
                                disabled={savingLesson.has(saveKey)}
                                onCheckedChange={(checked) =>
                                  toggleLessonProgress(Number(e.id), Number(l.id), checked === true, progressRecord)
                                }
                              />
                              <label htmlFor={`prog-${e.id}-${l.id}`} className="text-sm cursor-pointer">
                                {l.attributes.order ? `${l.attributes.order}. ` : ""}{l.attributes.name}
                              </label>
                            </div>
                          )
                        })
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
