"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  BookOpen,
  Users as UsersIcon,
  Plus,
  Edit,
  Trash2,
  Clock,
  Video,
  Eye,
  ChevronDown,
  ChevronUp,
  UserPlus,
  CheckCircle2,
  Award,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  lessonSchema,
  LessonFormData,
} from "@/modules/schools-training/validations";
import LoadingSpinner from "@/components/loading-spinner";
import { useTranslation } from "@/context/i18n-context";
import MemberComboboxField from "@/components/member-field";
import UserAvatar from "@/components/user-avatar";
import { LessonViewDialog } from "@/modules/schools-training/components/lesson-view-dialog";
import { toast } from "sonner";

interface Member {
  id: number;
  full_name: string;
  first_name: string;
  last_name: string;
  color: string;
}

interface CourseAttrs {
  name: string;
  description: string | null;
  level: "basic" | "intermediate";
  status: "active" | "inactive";
  church_id?: number;
}

interface LessonAttrs {
  name: string;
  content: string | null;
  order: number;
  duration_minutes: number;
  is_published: boolean;
  video_url: string | null;
  course_id: number;
}

interface EnrollmentAttrs {
  enrolled_at: string;
  status: string;
  progress: string;
  completed_at: string | null;
  course_id: number;
  member_id: number;
  member?: {
    data: {
      first_name?: string;
      last_name?: string;
      email?: string;
      color?: string;
    };
  };
}

interface LessonProgressAttrs {
  enrollment_id: number;
  lesson_id: number;
  completed: boolean;
  completed_at: string | null;
}

interface ApiResource<T> {
  id: string;
  type: string;
  attributes: T;
}

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale } = useTranslation();
  const courseId = Number(params.id);
  const { setBreadcrumbs } = useBreadcrumbs();

  const [course, setCourse] = useState<ApiResource<CourseAttrs> | null>(null);
  const [lessons, setLessons] = useState<ApiResource<LessonAttrs>[]>([]);
  const [enrollments, setEnrollments] = useState<
    ApiResource<EnrollmentAttrs>[]
  >([]);
  const [membersOptions, setMembersOptions] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  // Lesson Sheet & Dialog states
  const [isLessonSheetOpen, setIsLessonSheetOpen] = useState(false);
  const [editingLesson, setEditingLesson] =
    useState<ApiResource<LessonAttrs> | null>(null);
  const [viewingLesson, setViewingLesson] = useState<{
    id: string | number;
    name: string;
    content: string | null;
    order: number;
    duration_minutes: number;
    is_published: boolean;
    video_url: string | null;
  } | null>(null);

  // Enrollment states
  const [enrollMemberId, setEnrollMemberId] = useState<number>(0);
  const [enrolling, setEnrolling] = useState(false);
  const [expandedEnrollmentId, setExpandedEnrollmentId] = useState<
    string | null
  >(null);
  const [lessonProgress, setLessonProgress] = useState<
    Record<string, ApiResource<LessonProgressAttrs>[]>
  >({});
  const [savingLesson, setSavingLesson] = useState<Set<string>>(new Set());

  // Delete Alert Dialog states
  const [deleteLessonId, setDeleteLessonId] = useState<string | null>(null);
  const [deleteEnrollmentId, setDeleteEnrollmentId] = useState<string | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const lessonForm = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      name: "",
      content: "",
      order: 1,
      duration_minutes: 30,
      is_published: true,
      video_url: "",
    },
  });

  useEffect(() => {
    if (!Number.isFinite(courseId)) {
      toast.error("Curso inválido", {
        description: "El identificador del curso no es válido",
      });
      router.push(`/${locale}/schools-training`);
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function loadAll() {
    try {
      setLoading(true);

      const courseRes = await fetch(`/api/courses/${courseId}`).then((r) =>
        r.json(),
      );
      const courseData: ApiResource<CourseAttrs> = courseRes?.data ?? null;
      setCourse(courseData);

      const churchId: number | undefined = courseData?.attributes?.church_id;
      const membersUrl = churchId
        ? `/api/members/field?churchId=${churchId}`
        : `/api/members/field`;

      const [lessonsRes, enrollmentsRes, membersRes] = await Promise.all([
        fetch(`/api/courses/${courseId}/lessons`).then((r) => r.json()),
        fetch(`/api/courses/${courseId}/enrollments`).then((r) => r.json()),
        fetch(membersUrl).then((r) => r.json()),
      ]);

      setLessons(lessonsRes?.data ?? []);
      setEnrollments(enrollmentsRes?.data ?? []);
      setMembersOptions(membersRes?.data ?? []);

      setBreadcrumbs([
        { label: "Escuelas y formación", href: "/schools-training" },
        { label: courseData?.attributes?.name ?? `Curso #${courseId}` },
      ]);
    } catch {
      toast.error("Error", {
        description: "No se pudieron cargar los detalles del curso",
      });
    } finally {
      setLoading(false);
    }
  }

  function getMemberName(
    member_id: number,
    embeddedMember?: EnrollmentAttrs["member"],
  ): string {
    const d = embeddedMember?.data;
    if (d?.first_name || d?.last_name) {
      return `${d.first_name ?? ""} ${d.last_name ?? ""}`.trim();
    }
    const m = membersOptions.find((m) => m.id === member_id);
    if (!m) return `Miembro #${member_id}`;
    return m.full_name || `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim();
  }

  function getMemberColor(
    member_id: number,
    embeddedMember?: EnrollmentAttrs["member"],
  ): string | undefined {
    const d = embeddedMember?.data;
    if (d?.color) return d.color;
    const m = membersOptions.find((m) => m.id === member_id);
    return m?.color;
  }

  async function loadLessonProgress(enrollmentId: string) {
    const res = await fetch(
      `/api/course-lesson-progress?enrollment_id=${enrollmentId}&per_page=100`,
    ).then((r) => r.json());
    const records: ApiResource<LessonProgressAttrs>[] = res?.data ?? [];
    setLessonProgress((prev) => ({ ...prev, [enrollmentId]: records }));
  }

  async function reloadEnrollments() {
    const res = await fetch(`/api/courses/${courseId}/enrollments`).then((r) =>
      r.json(),
    );
    setEnrollments(res?.data ?? []);
  }

  async function toggleEnrollment(enrollmentId: string) {
    if (expandedEnrollmentId === enrollmentId) {
      setExpandedEnrollmentId(null);
    } else {
      setExpandedEnrollmentId(enrollmentId);
      if (!lessonProgress[enrollmentId]) {
        await loadLessonProgress(enrollmentId);
      }
    }
  }

  async function toggleLessonProgress(
    enrollmentId: number,
    lessonId: number,
    completed: boolean,
    existingRecord?: ApiResource<LessonProgressAttrs>,
  ) {
    const saveKey = `${enrollmentId}-${lessonId}`;
    setSavingLesson((prev) => new Set(prev).add(saveKey));
    try {
      const payload = {
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString().split("T")[0],
      };
      if (completed) {
        const res = await fetch("/api/course-lesson-progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.message ?? "Error al guardar el progreso");
        }
      } else if (existingRecord) {
        const res = await fetch(
          `/api/course-lesson-progress/${existingRecord.id}`,
          {
            method: "DELETE",
          },
        );
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.message ?? "Error al eliminar el progreso");
        }
      }

      const progressRes = await fetch(
        `/api/course-lesson-progress?enrollment_id=${enrollmentId}&per_page=100`,
      ).then((r) => r.json());
      const updatedRecords: ApiResource<LessonProgressAttrs>[] =
        progressRes?.data ?? [];
      setLessonProgress((prev) => ({
        ...prev,
        [String(enrollmentId)]: updatedRecords,
      }));

      await reloadEnrollments();
    } catch {
      toast.error("Error", {
        description: "No se pudo guardar el progreso de la lección",
      });
    } finally {
      setSavingLesson((prev) => {
        const s = new Set(prev);
        s.delete(saveKey);
        return s;
      });
    }
  }

  const openCreateLesson = () => {
    setEditingLesson(null);
    const nextOrder = lessons.length + 1;
    lessonForm.reset({
      name: "",
      content: "",
      order: nextOrder,
      duration_minutes: 30,
      is_published: true,
      video_url: "",
      course_id: courseId,
    });
    setIsLessonSheetOpen(true);
  };

  const openEditLesson = (lesson: ApiResource<LessonAttrs>) => {
    setEditingLesson(lesson);
    lessonForm.reset({
      name: lesson.attributes.name,
      content: lesson.attributes.content ?? "",
      order: lesson.attributes.order,
      duration_minutes: lesson.attributes.duration_minutes,
      is_published: lesson.attributes.is_published,
      video_url: lesson.attributes.video_url ?? "",
      course_id: lesson.attributes.course_id,
    });
    setIsLessonSheetOpen(true);
  };

  const saveLesson = async (data: LessonFormData) => {
    try {
      if (editingLesson) {
        const res = await fetch(
          `/api/courses/${courseId}/lessons/${editingLesson.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          },
        );
        if (!res.ok) throw new Error("Error al actualizar la lección");
        toast.success("Lección actualizada con éxito");
      } else {
        const res = await fetch(`/api/courses/${courseId}/lessons`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, course_id: courseId }),
        });
        if (!res.ok) throw new Error("Error al agregar la lección");
        toast.success("Lección agregada con éxito");
      }
      setIsLessonSheetOpen(false);
      await loadAll();
    } catch {
      toast.error("Error", {
        description: "No se pudo guardar la lección",
      });
    }
  };

  const confirmDeleteLesson = async () => {
    if (!deleteLessonId) return;
    try {
      setIsDeleting(true);
      const res = await fetch(
        `/api/courses/${courseId}/lessons/${deleteLessonId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Error al eliminar la lección");
      toast.success("Lección eliminada");
      setDeleteLessonId(null);
      await loadAll();
    } catch {
      toast.error("Error", {
        description: "No se pudo eliminar la lección",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const enrollMember = async () => {
    if (!enrollMemberId) return;
    try {
      setEnrolling(true);
      const res = await fetch(`/api/courses/${courseId}/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: enrollMemberId,
          enrolled_at: new Date().toISOString().split("T")[0],
          status: "active",
          progress: 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(
          err?.message ??
            "El miembro ya se encuentra inscrito o hubo un error.",
        );
      }
      toast.success("Estudiante inscrito exitosamente");
      setEnrollMemberId(0);
      await loadAll();
    } catch (e) {
      toast.error("Error al inscribir", {
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setEnrolling(false);
    }
  };

  const confirmDeleteEnrollment = async () => {
    if (!deleteEnrollmentId) return;
    try {
      setIsDeleting(true);
      const res = await fetch(
        `/api/courses/${courseId}/enrollments/${deleteEnrollmentId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Error al eliminar la inscripción");
      toast.success("Inscripción cancelada");
      setDeleteEnrollmentId(null);
      await loadAll();
    } catch {
      toast.error("Error", {
        description: "No se pudo eliminar la inscripción",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner title="Detalles del Curso" />;
  }

  const sortedLessons = [...lessons].sort(
    (a, b) => a.attributes.order - b.attributes.order,
  );
  const totalDuration = lessons.reduce(
    (acc, l) => acc + (l.attributes.duration_minutes || 0),
    0,
  );
  const totalHours = Math.floor(totalDuration / 60);
  const remainingMins = totalDuration % 60;
  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce(
            (acc, e) => acc + Number(e.attributes.progress || 0),
            0,
          ) / enrollments.length,
        )
      : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/${locale}/schools-training`)}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver a Escuelas y Formación
        </Button>

        <Button variant="outline" size="sm" onClick={loadAll} className="gap-2">
          <RefreshCw className="size-3.5" />
          Refrescar
        </Button>
      </div>

      {/* Hero Summary Header Card */}
      <Card className="relative overflow-hidden border border-border/80 bg-card shadow-sm">
        <div className="h-2 w-full bg-gradient-to-r from-primary via-indigo-500 to-purple-500" />
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20 font-medium"
                >
                  {course?.attributes?.level === "basic"
                    ? "Nivel Básico"
                    : "Nivel Intermedio"}
                </Badge>
                <Badge
                  variant={
                    course?.attributes?.status === "active"
                      ? "default"
                      : "secondary"
                  }
                >
                  {course?.attributes?.status === "active"
                    ? "Curso Activo"
                    : "Inactivo"}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {course?.attributes?.name ?? `Curso #${courseId}`}
              </h1>

              <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
                {course?.attributes?.description ||
                  "Sin descripción proporcionada para este programa de formación."}
              </p>
            </div>

            {/* Quick Metrics Cards inside Hero */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
              <div className="p-3 bg-muted/40 rounded-xl border text-center space-y-0.5 min-w-[100px]">
                <div className="text-xl font-bold text-foreground">
                  {lessons.length}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <BookOpen className="size-3 text-primary" /> Lecciones
                </div>
              </div>

              <div className="p-3 bg-muted/40 rounded-xl border text-center space-y-0.5 min-w-[100px]">
                <div className="text-xl font-bold text-foreground">
                  {totalHours > 0
                    ? `${totalHours}h ${remainingMins}m`
                    : `${remainingMins}m`}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Clock className="size-3 text-blue-500" /> Duración
                </div>
              </div>

              <div className="p-3 bg-muted/40 rounded-xl border text-center space-y-0.5 min-w-[100px]">
                <div className="text-xl font-bold text-foreground">
                  {enrollments.length}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <UsersIcon className="size-3 text-emerald-500" /> Inscritos
                </div>
              </div>

              <div className="p-3 bg-muted/40 rounded-xl border text-center space-y-0.5 min-w-[100px]">
                <div className="text-xl font-bold text-foreground">
                  {avgProgress}%
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Award className="size-3 text-amber-500" /> Prom. Éxito
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs Section */}
      <Tabs defaultValue="lessons" className="space-y-6">
        <TabsList className="bg-card p-1.5 rounded-xl border flex items-center justify-start w-fit gap-2 shadow-sm">
          <TabsTrigger
            value="lessons"
            className="gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <BookOpen className="size-4" />
            Lecciones ({lessons.length})
          </TabsTrigger>
          <TabsTrigger
            value="enrollments"
            className="gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <UsersIcon className="size-4" />
            Estudiantes ({enrollments.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Lessons Management */}
        <TabsContent value="lessons" className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card p-4 rounded-xl border">
            <div>
              <h3 className="text-lg font-bold">
                Programa Académico de Lecciones
              </h3>
              <p className="text-xs text-muted-foreground">
                Organiza el temario y recursos multimedia para los alumnos.
              </p>
            </div>

            <Button onClick={openCreateLesson} className="gap-2 shadow-sm">
              <Plus className="size-4" />
              Agregar Lección
            </Button>
          </div>

          {sortedLessons.length === 0 ? (
            <div className="p-12 text-center border border-dashed rounded-xl bg-card/40 flex flex-col items-center justify-center space-y-3">
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <BookOpen className="size-8" />
              </div>
              <h4 className="text-base font-semibold">
                Este curso no tiene lecciones aún
              </h4>
              <p className="text-xs text-muted-foreground max-w-sm">
                Agrega la primera lección para definir el temario del curso.
              </p>
              <Button onClick={openCreateLesson} size="sm">
                Agregar Primera Lección
              </Button>
            </div>
          ) : (
            <div className="grid gap-3">
              {sortedLessons.map((l) => (
                <Card
                  key={l.id}
                  className="border hover:border-primary/40 transition-all duration-200"
                >
                  <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="size-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                        #{l.attributes.order}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-base text-foreground">
                            {l.attributes.name}
                          </h4>
                          <Badge
                            variant={
                              l.attributes.is_published
                                ? "outline"
                                : "secondary"
                            }
                            className="text-xs"
                          >
                            {l.attributes.is_published
                              ? "Publicada"
                              : "Borrador"}
                          </Badge>
                          {l.attributes.video_url && (
                            <Badge
                              variant="secondary"
                              className="gap-1 text-xs text-blue-600 dark:text-blue-400 bg-blue-500/10"
                            >
                              <Video className="size-3" /> Video
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" />
                            {l.attributes.duration_minutes} min
                          </span>
                          {l.attributes.content && (
                            <span className="line-clamp-1 max-w-md">
                              {l.attributes.content}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setViewingLesson({
                            id: l.id,
                            name: l.attributes.name,
                            content: l.attributes.content,
                            order: l.attributes.order,
                            duration_minutes: l.attributes.duration_minutes,
                            is_published: l.attributes.is_published,
                            video_url: l.attributes.video_url,
                          })
                        }
                        className="gap-1 text-xs"
                      >
                        <Eye className="size-3.5" />
                        Ver
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditLesson(l)}
                        className="size-8 text-muted-foreground hover:text-foreground"
                        title="Editar lección"
                      >
                        <Edit className="size-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteLessonId(l.id)}
                        className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Eliminar lección"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Tab 2: Students & Enrollments */}
        <TabsContent value="enrollments" className="space-y-6">
          {/* Enroll Student Card */}
          <Card className="border shadow-sm">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <UserPlus className="size-4 text-primary" />
                Inscribir Nuevo Estudiante
              </CardTitle>
              <CardDescription className="text-xs">
                Selecciona un miembro de la iglesia para incorporarlo a este
                curso de formación.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <MemberComboboxField
                    filterChurchId={course?.attributes.church_id}
                    type="openField"
                    onChange={(v) => setEnrollMemberId(Number(v))}
                  />
                </div>
                <Button
                  onClick={enrollMember}
                  disabled={!enrollMemberId || enrolling}
                  className="gap-2 shrink-0 shadow-sm"
                >
                  <UserPlus className="size-4" />
                  {enrolling ? "Inscribiendo..." : "Inscribir Estudiante"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Enrollments List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Listado de Estudiantes Inscritos ({enrollments.length})
              </h3>
            </div>

            {enrollments.length === 0 ? (
              <div className="p-12 text-center border border-dashed rounded-xl bg-card/40 flex flex-col items-center justify-center space-y-3">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <UsersIcon className="size-8" />
                </div>
                <h4 className="text-base font-semibold">
                  No hay estudiantes inscritos
                </h4>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Utiliza el buscador superior para inscribir miembros a este
                  curso.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {enrollments.map((e) => {
                  const studentName = getMemberName(
                    e.attributes.member_id,
                    e.attributes.member,
                  );
                  const studentColor = getMemberColor(
                    e.attributes.member_id,
                    e.attributes.member,
                  );
                  const progressVal = Number(e.attributes.progress || 0);
                  const isExpanded = expandedEnrollmentId === e.id;
                  const isCompletedStatus =
                    e.attributes.status === "complete" || progressVal === 100;

                  return (
                    <Card
                      key={e.id}
                      className="border transition-all duration-200"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={studentName}
                              color={studentColor}
                              className="size-10 text-sm font-bold border"
                            />

                            <div className="space-y-0.5">
                              <h4 className="font-bold text-base text-foreground">
                                {studentName}
                              </h4>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>
                                  Inscrito: {e.attributes.enrolled_at}
                                </span>
                                <span>•</span>
                                <Badge
                                  variant={
                                    isCompletedStatus ? "default" : "secondary"
                                  }
                                  className="text-[10px] h-4"
                                >
                                  {isCompletedStatus
                                    ? "Completado"
                                    : "En Curso"}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                            <div className="flex items-center gap-2 text-right">
                              <span className="text-sm font-bold text-foreground">
                                {progressVal}%
                              </span>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleEnrollment(e.id)}
                              className="gap-1.5 text-xs"
                            >
                              {isExpanded ? (
                                <>
                                  Ocultar Lecciones
                                  <ChevronUp className="size-3.5" />
                                </>
                              ) : (
                                <>
                                  Ver Progreso
                                  <ChevronDown className="size-3.5" />
                                </>
                              )}
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteEnrollmentId(e.id)}
                              className="size-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              title="Cancelar inscripción"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <Progress
                            value={progressVal}
                            className="h-2 rounded-full"
                          />
                        </div>

                        {/* Expanded Lesson Checkbox Accordion */}
                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t space-y-3 bg-muted/20 p-4 rounded-xl border">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                              <CheckCircle2 className="size-3.5 text-primary" />
                              Control de Asistencia y Progreso por Lección
                            </h5>

                            {sortedLessons.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                Este curso no posee lecciones creadas.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                {sortedLessons.map((l) => {
                                  const progressRecord = lessonProgress[
                                    e.id
                                  ]?.find(
                                    (p) =>
                                      p.attributes.lesson_id === Number(l.id),
                                  );
                                  const isCompleted =
                                    progressRecord?.attributes.completed ??
                                    false;
                                  const saveKey = `${e.id}-${l.id}`;
                                  const isSaving = savingLesson.has(saveKey);

                                  return (
                                    <div
                                      key={l.id}
                                      className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                                        isCompleted
                                          ? "bg-emerald-500/10 border-emerald-500/30"
                                          : "bg-background"
                                      }`}
                                    >
                                      <Checkbox
                                        id={`prog-${e.id}-${l.id}`}
                                        checked={isCompleted}
                                        disabled={isSaving}
                                        onCheckedChange={(checked) =>
                                          toggleLessonProgress(
                                            Number(e.id),
                                            Number(l.id),
                                            checked === true,
                                            progressRecord,
                                          )
                                        }
                                        className="size-4"
                                      />
                                      <label
                                        htmlFor={`prog-${e.id}-${l.id}`}
                                        className="text-xs font-medium cursor-pointer flex-1 line-clamp-1 select-none"
                                      >
                                        #{l.attributes.order}.{" "}
                                        {l.attributes.name}
                                      </label>
                                      <span className="text-[10px] text-muted-foreground">
                                        {l.attributes.duration_minutes}m
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Lesson View Dialog */}
      <LessonViewDialog
        isOpen={!!viewingLesson}
        onOpenChange={(open) => !open && setViewingLesson(null)}
        lesson={viewingLesson}
      />

      {/* Lesson Creation / Editing Sheet */}
      <Sheet open={isLessonSheetOpen} onOpenChange={setIsLessonSheetOpen}>
        <SheetContent className="sm:max-w-[500px] overflow-y-auto">
          <SheetHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <BookOpen className="size-5" />
              </div>
              <div>
                <SheetTitle>
                  {editingLesson ? "Editar Lección" : "Agregar Nueva Lección"}
                </SheetTitle>
                <SheetDescription className="text-xs">
                  {editingLesson
                    ? "Modifica el contenido o detalles de la lección."
                    : "Ingresa los detalles de la nueva lección para este curso."}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          <form
            onSubmit={lessonForm.handleSubmit(saveLesson)}
            className="space-y-4 pt-4"
          >
            <Controller
              control={lessonForm.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={!!fieldState.error}>
                  <FieldLabel htmlFor="lesson-name">
                    Título de la Lección *
                  </FieldLabel>
                  <Input
                    id="lesson-name"
                    placeholder="ej. Lección 1: Fundamentos de la Fe"
                    {...field}
                    aria-invalid={!!fieldState.error}
                  />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Controller
                control={lessonForm.control}
                name="order"
                render={({ field, fieldState }) => (
                  <Field data-invalid={!!fieldState.error}>
                    <FieldLabel htmlFor="lesson-order">Orden # *</FieldLabel>
                    <Input
                      id="lesson-order"
                      type="number"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? ""
                            : e.target.valueAsNumber || 0,
                        )
                      }
                      aria-invalid={!!fieldState.error}
                    />
                    {fieldState.error && (
                      <FieldError>{fieldState.error.message}</FieldError>
                    )}
                  </Field>
                )}
              />

              <Controller
                control={lessonForm.control}
                name="duration_minutes"
                render={({ field, fieldState }) => (
                  <Field data-invalid={!!fieldState.error}>
                    <FieldLabel htmlFor="lesson-duration">
                      Duración (min) *
                    </FieldLabel>
                    <Input
                      id="lesson-duration"
                      type="number"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? ""
                            : e.target.valueAsNumber || 0,
                        )
                      }
                      aria-invalid={!!fieldState.error}
                    />
                    {fieldState.error && (
                      <FieldError>{fieldState.error.message}</FieldError>
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={lessonForm.control}
              name="video_url"
              render={({ field, fieldState }) => (
                <Field data-invalid={!!fieldState.error}>
                  <FieldLabel htmlFor="lesson-video-url">
                    URL del Video (Opcional)
                  </FieldLabel>
                  <Input
                    id="lesson-video-url"
                    type="url"
                    placeholder="https://youtube.com/..."
                    {...field}
                    value={field.value ?? ""}
                    aria-invalid={!!fieldState.error}
                  />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <Controller
              control={lessonForm.control}
              name="content"
              render={({ field, fieldState }) => (
                <Field data-invalid={!!fieldState.error}>
                  <FieldLabel htmlFor="lesson-content">
                    Contenido / Resumen
                  </FieldLabel>
                  <Textarea
                    id="lesson-content"
                    placeholder="Puntos principales o resumen pedagógico..."
                    className="min-h-[100px] resize-none"
                    {...field}
                    value={field.value ?? ""}
                    aria-invalid={!!fieldState.error}
                  />
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </Field>
              )}
            />

            <Controller
              control={lessonForm.control}
              name="is_published"
              render={({ field }) => (
                <Field
                  orientation="horizontal"
                  className="items-center justify-between p-3 border rounded-xl bg-muted/20"
                >
                  <FieldContent>
                    <FieldLabel
                      htmlFor="lesson-is-published"
                      className="text-sm font-medium"
                    >
                      Publicar Lección
                    </FieldLabel>
                    <FieldDescription className="text-xs text-muted-foreground">
                      Permite que los estudiantes vean esta lección.
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="lesson-is-published"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </Field>
              )}
            />

            <SheetFooter className="pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsLessonSheetOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={lessonForm.formState.isSubmitting}
                className="gap-2"
              >
                <Sparkles className="size-4" />
                {editingLesson ? "Guardar Cambios" : "Agregar Lección"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Delete Lesson Confirm Dialog */}
      <AlertDialog
        open={!!deleteLessonId}
        onOpenChange={(open) => !open && setDeleteLessonId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar lección?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará la lección y los
              registros de progreso asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteLesson}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Enrollment Confirm Dialog */}
      <AlertDialog
        open={!!deleteEnrollmentId}
        onOpenChange={(open) => !open && setDeleteEnrollmentId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar inscripción?</AlertDialogTitle>
            <AlertDialogDescription>
              Se cancelará la inscripción del estudiante a este curso de
              formación.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteEnrollment}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Eliminando..." : "Eliminar Inscripción"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
