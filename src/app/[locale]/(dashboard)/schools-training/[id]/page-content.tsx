"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { useCourse } from "@/modules/schools-training/hooks/useCoursesQueries";
import { useLessons } from "@/modules/schools-training/hooks/useLessonsQueries";
import { useEnrollments } from "@/modules/schools-training/hooks/useEnrollmentsQueries";
import { useLessonsMutations } from "@/modules/schools-training/hooks/useLessonsMutations";
import { useEnrollmentsMutations } from "@/modules/schools-training/hooks/useEnrollmentsMutations";
import { CourseLessonResource } from "@/modules/schools-training/types";
import { LayoutPage } from "../../layoutPage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseDetailHeader } from "@/modules/schools-training/components/detail/course-detail-header";
import { CourseLessonsTab } from "@/modules/schools-training/components/detail/course-lessons-tab";
import { CourseEnrollmentsTab } from "@/modules/schools-training/components/detail/course-enrollments-tab";
import { CourseDeleteDialog } from "@/modules/schools-training/components/detail/course-delete-dialog";
import { LessonViewDialog } from "@/modules/schools-training/components/lesson-view-dialog";
import { LessonFormDialog } from "@/modules/schools-training/components/lesson-form-dialog";
import { EnrollmentFormDialog } from "@/modules/schools-training/components/enrollment-form-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getLessonSchema, getEnrollmentSchema, LessonFormData, EnrollmentFormData } from "@/modules/schools-training/validations";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import LoadingSpinner from "@/components/loading-spinner";

export default function CourseDetailPage() {
  const { id } = useParams() as { id: string };
  const courseId = Number(id);
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();

  const { data: course, isLoading: isCourseLoading } = useCourse(id);
  const { data: lessonsData } = useLessons({ course_id: courseId, perPage: 100 });
  const { data: enrollData } = useEnrollments({ course_id: courseId, perPage: 100 });
  const lessons = lessonsData?.data || [];
  const enrollments = enrollData?.data || [];

  const { create: createLesson, update: updateLesson, destroy: deleteLesson, isLoading: isLessonLoading } = useLessonsMutations();
  const { create: createEnrollment, destroy: deleteEnrollment, isLoading: isEnrollLoading } = useEnrollmentsMutations();

  const [activeTab, setActiveTab] = useState<"lessons" | "enrollments">("lessons");
  const [viewingLesson, setViewingLesson] = useState<CourseLessonResource | null>(null);
  const [editingLesson, setEditingLesson] = useState<CourseLessonResource | null>(null);
  const [isLessonOpen, setIsLessonOpen] = useState(false);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [delLessonId, setDelLessonId] = useState<number | string | null>(null);
  const [delEnrollId, setDelEnrollId] = useState<number | string | null>(null);

  const lessonForm = useForm<LessonFormData>({
    resolver: zodResolver(getLessonSchema(t)),
    defaultValues: { course_id: courseId, order: lessons.length + 1, duration_minutes: 45, is_published: true },
  });
  const enrollForm = useForm<EnrollmentFormData>({
    resolver: zodResolver(getEnrollmentSchema(t)),
    defaultValues: { course_id: courseId, status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0] },
  });

  const onLessonSubmit = async (data: LessonFormData) => {
    if (!editingLesson) await createLesson.mutateAsync(data);
    else await updateLesson.mutateAsync({ id: editingLesson.id, ...data });
    setIsLessonOpen(false);
  };

  const onEnrollSubmit = async (data: EnrollmentFormData) => {
    await createEnrollment.mutateAsync(data);
    setIsEnrollOpen(false);
  };

  if (isCourseLoading) return <div className="p-12 flex justify-center"><LoadingSpinner /></div>;
  if (!course) return <div className="p-8 text-center text-sm text-muted-foreground">{t("schools.detail.course_not_found")}</div>;

  return (
    <LayoutPage title={course.attributes.name} description={t("schools.detail.syllabus")} permission_view={PERMISSIONS.COURSES.VIEW} breadcrumbs={[{ label: t("schools.title"), href: "/schools-training" }, { label: course.attributes.name }]}>
      <div className="space-y-6">
        <CourseDetailHeader course={course} lessons={lessons} enrollments={enrollments} />
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="grid w-full max-w-xs grid-cols-2">
            <TabsTrigger value="lessons">{t("schools.tabs.lessons")}</TabsTrigger>
            <TabsTrigger value="enrollments">{t("schools.tabs.enrollments")}</TabsTrigger>
          </TabsList>
          <TabsContent value="lessons" className="pt-2">
            <CourseLessonsTab lessons={lessons} canCreate={hasPermission(PERMISSIONS.COURSE_LESSONS.CREATE)} canEdit={hasPermission(PERMISSIONS.COURSE_LESSONS.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSE_LESSONS.DELETE)} onOpenCreate={() => { setEditingLesson(null); lessonForm.reset({ course_id: courseId, order: lessons.length + 1, duration_minutes: 45, is_published: true }); setIsLessonOpen(true); }} onViewLesson={setViewingLesson} onEditLesson={(l) => { setEditingLesson(l); lessonForm.reset({ name: l.attributes.name, content: l.attributes.content ?? "", order: l.attributes.order, duration_minutes: l.attributes.duration_minutes, is_published: l.attributes.is_published, video_url: l.attributes.video_url ?? "", course_id: courseId }); setIsLessonOpen(true); }} onDeleteLesson={setDelLessonId} />
          </TabsContent>
          <TabsContent value="enrollments" className="pt-2">
            <CourseEnrollmentsTab enrollments={enrollments} lessons={lessons} canEnroll={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.CREATE)} canDelete={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.DELETE)} onOpenEnroll={() => { enrollForm.reset({ course_id: courseId, status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0] }); setIsEnrollOpen(true); }} onDeleteEnrollment={setDelEnrollId} />
          </TabsContent>
        </Tabs>
        <LessonViewDialog isOpen={Boolean(viewingLesson)} onOpenChange={(open) => !open && setViewingLesson(null)} lesson={viewingLesson ? { id: viewingLesson.id, name: viewingLesson.attributes.name, content: viewingLesson.attributes.content, order: viewingLesson.attributes.order, duration_minutes: viewingLesson.attributes.duration_minutes, is_published: viewingLesson.attributes.is_published, video_url: viewingLesson.attributes.video_url } : null} />
        <LessonFormDialog isOpen={isLessonOpen} onOpenChange={setIsLessonOpen} form={lessonForm} onSubmit={onLessonSubmit} selected={editingLesson} onReset={() => setEditingLesson(null)} hideCourseId />
        <EnrollmentFormDialog isOpen={isEnrollOpen} onOpenChange={setIsEnrollOpen} form={enrollForm} onSubmit={onEnrollSubmit} selected={null} onReset={() => {}} hideCourseId />
        <CourseDeleteDialog open={Boolean(delLessonId)} onOpenChange={(open) => !open && setDelLessonId(null)} title={t("schools.detail.delete_lesson_title")} description={t("schools.detail.delete_lesson_desc")} onConfirm={async () => { if (delLessonId) { await deleteLesson.mutateAsync(delLessonId); setDelLessonId(null); } }} isLoading={isLessonLoading} />
        <CourseDeleteDialog open={Boolean(delEnrollId)} onOpenChange={(open) => !open && setDelEnrollId(null)} title={t("schools.detail.delete_enrollment_title")} description={t("schools.detail.delete_enrollment_desc")} onConfirm={async () => { if (delEnrollId) { await deleteEnrollment.mutateAsync(delEnrollId); setDelEnrollId(null); } }} isLoading={isEnrollLoading} />
      </div>
    </LayoutPage>
  );
}
