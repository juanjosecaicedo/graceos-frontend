"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseDetailHeader } from "@/modules/schools-training/components/detail/course-detail-header";
import { CourseLessonsTab } from "@/modules/schools-training/components/detail/course-lessons-tab";
import { CourseEnrollmentsTab } from "@/modules/schools-training/components/detail/course-enrollments-tab";
import { CourseDeleteDialog } from "@/modules/schools-training/components/detail/course-delete-dialog";
import { LessonViewDialog } from "@/modules/schools-training/components/lesson-view-dialog";
import { LessonFormDialog } from "@/modules/schools-training/components/lesson-form-dialog";
import { EnrollmentFormDialog } from "@/modules/schools-training/components/enrollment-form-dialog";
import LoadingSpinner from "@/components/loading-spinner";
import { useCourseDetailPageState } from "@/modules/schools-training/hooks/useCourseDetailPageState";
import { useDisableInspectGuard } from "@/modules/schools-training/hooks/useDisableInspectGuard";

export default function CourseDetailPage() {
  useDisableInspectGuard(true);
  const { hasPermission } = usePermissions();
  const s = useCourseDetailPageState();

  if (s.isCourseLoading) return <div className="p-12 flex justify-center"><LoadingSpinner /></div>;
  if (!s.course) return <div className="p-8 text-center text-sm text-muted-foreground">{s.t("schools.detail.course_not_found")}</div>;

  return (
    <LayoutPage
      title={s.course.attributes.name}
      description={s.t("schools.detail.syllabus")}
      permission_view={PERMISSIONS.COURSES.VIEW}
      breadcrumbs={[{ label: s.t("schools.title"), href: `/${s.locale}/schools-training` }, { label: s.course.attributes.name }]}
    >
      <div className="space-y-6 min-w-0">
        <CourseDetailHeader course={s.course} lessons={s.lessons} enrollments={s.enrollments} />
        <Tabs value={s.activeTab} onValueChange={(v) => s.setActiveTab(v as typeof s.activeTab)} className="min-w-0">
          <TabsList className="grid w-full sm:w-fit grid-cols-2 h-auto min-h-9">
            <TabsTrigger value="lessons" className="text-xs sm:text-sm px-2.5 py-1.5 truncate">
              {s.t("schools.tabs.lessons")}
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="text-xs sm:text-sm px-2.5 py-1.5 truncate">
              {s.t("schools.tabs.enrollments")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="lessons" className="pt-2 min-w-0">
            <CourseLessonsTab
              lessons={s.lessons}
              canCreate={hasPermission(PERMISSIONS.COURSE_LESSONS.CREATE)}
              canEdit={hasPermission(PERMISSIONS.COURSE_LESSONS.EDIT)}
              canDelete={hasPermission(PERMISSIONS.COURSE_LESSONS.DELETE)}
              onOpenCreate={() => { s.setEditingLesson(null); s.lessonForm.reset({ course_id: s.courseId, order: s.lessons.length + 1, duration_minutes: 45, is_published: true, video_url: "", video_file_id: null, resource_file_ids: [] }); s.setIsLessonOpen(true); }}
              onViewLesson={s.setViewingLesson}
              onEditLesson={(l) => { s.setEditingLesson(l); s.lessonForm.reset({ name: l.attributes.name, content: l.attributes.content ?? "", order: l.attributes.order, duration_minutes: l.attributes.duration_minutes, is_published: l.attributes.is_published, video_url: l.attributes.video_url ?? "", video_file_id: l.attributes.video_file_id ?? null, resource_file_ids: l.attributes.resource_file_ids ?? [], course_id: s.courseId }); s.setIsLessonOpen(true); }}
              onDeleteLesson={s.setDelLessonId}
            />
          </TabsContent>
          <TabsContent value="enrollments" className="pt-2 min-w-0">
            <CourseEnrollmentsTab
              enrollments={s.enrollments}
              lessons={s.lessons}
              canEnroll={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.CREATE)}
              canDelete={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.DELETE)}
              onOpenEnroll={() => { s.enrollForm.reset({ course_id: s.courseId, status: "active", progress: 0, enrolled_at: new Date().toISOString().split("T")[0] }); s.setIsEnrollOpen(true); }}
              onDeleteEnrollment={s.setDelEnrollId}
            />
          </TabsContent>
        </Tabs>
        <LessonViewDialog isOpen={Boolean(s.viewingLesson)} onOpenChange={(open) => !open && s.setViewingLesson(null)} lesson={s.viewingLesson ? { id: s.viewingLesson.id, name: s.viewingLesson.attributes.name, content: s.viewingLesson.attributes.content, order: s.viewingLesson.attributes.order, duration_minutes: s.viewingLesson.attributes.duration_minutes, is_published: s.viewingLesson.attributes.is_published, video_url: s.viewingLesson.attributes.video_url, video_file: s.viewingLesson.attributes.video_file, resources: s.viewingLesson.attributes.resources, video_views_total: s.viewingLesson.attributes.video_views_total, video_unique_viewers_count: s.viewingLesson.attributes.video_unique_viewers_count } : null} />
        <LessonFormDialog isOpen={s.isLessonOpen} onOpenChange={s.setIsLessonOpen} form={s.lessonForm} onSubmit={s.onLessonSubmit} selected={s.editingLesson} onReset={() => s.setEditingLesson(null)} hideCourseId hideTrigger churchId={s.course.attributes.church_id} />
        <EnrollmentFormDialog isOpen={s.isEnrollOpen} onOpenChange={s.setIsEnrollOpen} form={s.enrollForm} onSubmit={s.onEnrollSubmit} selected={null} onReset={() => {}} hideCourseId hideTrigger />
        <CourseDeleteDialog open={Boolean(s.delLessonId)} onOpenChange={(open) => !open && s.setDelLessonId(null)} title={s.t("schools.detail.delete_lesson_title")} description={s.t("schools.detail.delete_lesson_desc")} onConfirm={async () => { if (s.delLessonId) { await s.deleteLesson.mutateAsync(s.delLessonId); s.setDelLessonId(null); } }} isLoading={s.isLessonLoading} />
        <CourseDeleteDialog open={Boolean(s.delEnrollId)} onOpenChange={(open) => !open && s.setDelEnrollId(null)} title={s.t("schools.detail.delete_enrollment_title")} description={s.t("schools.detail.delete_enrollment_desc")} onConfirm={async () => { if (s.delEnrollId) { await s.deleteEnrollment.mutateAsync(s.delEnrollId); s.setDelEnrollId(null); } }} isLoading={s.isEnrollLoading} />
      </div>
    </LayoutPage>
  );
}
