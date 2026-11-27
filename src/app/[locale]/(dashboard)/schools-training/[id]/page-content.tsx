"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { CourseDetailHeader } from "@/modules/schools-training/components/detail/course-detail-header";
import { CourseDetailSidebar } from "@/modules/schools-training/components/detail/course-detail-sidebar";
import { CourseLessonsTab } from "@/modules/schools-training/components/detail/course-lessons-tab";
import { CourseEnrollmentsTab } from "@/modules/schools-training/components/detail/course-enrollments-tab";
import { CourseDeleteDialog } from "@/modules/schools-training/components/detail/course-delete-dialog";
import { CourseBatchEnrollDialog } from "@/modules/schools-training/components/detail/course-batch-enroll-dialog";
import { CourseFormDialog } from "@/modules/schools-training/components/course-form-dialog";
import { LessonViewDialog } from "@/modules/schools-training/components/lesson-view-dialog";
import { LessonFormDialog } from "@/modules/schools-training/components/lesson-form-dialog";
import LoadingSpinner from "@/components/loading-spinner";
import { useCourseDetailPageState } from "@/modules/schools-training/hooks/useCourseDetailPageState";
import { useDisableInspectGuard } from "@/modules/schools-training/hooks/useDisableInspectGuard";

export default function CourseDetailPage() {
  useDisableInspectGuard(true);
  const { hasPermission } = usePermissions();
  const s = useCourseDetailPageState();

  if (s.isCourseLoading) return <div className="p-12 flex justify-center"><LoadingSpinner /></div>;
  if (!s.course) return <div className="p-8 text-center text-sm text-muted-foreground">{s.t("schools.detail.course_not_found")}</div>;

  const canEditCourse = hasPermission(PERMISSIONS.COURSES.EDIT);
  const canDeleteCourse = hasPermission(PERMISSIONS.COURSES.DELETE);
  const nextLessonOrder = s.editingLesson ? Math.max(s.lessons.length, s.editingLesson.attributes.order) : s.lessons.length + 1;

  const handleOpenCreateLesson = () => {
    s.setEditingLesson(null);
    s.lessonForm.reset({ name: "", content: "", course_id: s.courseId, order: s.lessons.length + 1, duration_minutes: 45, is_published: true, video_url: "", video_file_id: null, thumbnail_file_id: null, resource_file_ids: [] });
    s.setIsLessonOpen(true);
  };

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COURSES.VIEW}
      breadcrumbs={[{ label: s.t("schools.title"), href: `/${s.locale}/schools-training` }, { label: s.course.attributes.name }]}
    >
      <div className="space-y-6 min-w-0 -mt-4">
        <CourseDetailHeader
          course={s.course} lessons={s.lessons} enrollments={s.enrollments}
          onStudentView={s.lessons.length > 0 ? () => s.setViewingLesson(s.lessons[0]) : undefined}
          onEditCourse={canEditCourse ? s.openEditCourse : undefined}
          onDeleteCourse={canDeleteCourse ? () => s.setIsDelCourseOpen(true) : undefined}
        />

        <div className="border-b border-border/70 flex items-center gap-6">
          {(["lessons", "enrollments"] as const).map((tabKey) => {
            const active = s.activeTab === tabKey;
            const count = tabKey === "lessons" ? s.lessons.length : s.enrollments.length;
            const label = tabKey === "lessons" ? s.t("schools.tabs.program_short") : s.t("schools.tabs.enrollments_short");
            return (
              <button key={tabKey} type="button" onClick={() => s.setActiveTab(tabKey)} className={`pb-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${active ? "border-emerald-700 text-foreground dark:border-emerald-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                <span>{label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${active ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold" : "bg-muted text-muted-foreground"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
          <div className="lg:col-span-8 min-w-0">
            {s.activeTab === "lessons" ? (
              <CourseLessonsTab
                lessons={s.lessons} canCreate={hasPermission(PERMISSIONS.COURSE_LESSONS.CREATE)} canEdit={hasPermission(PERMISSIONS.COURSE_LESSONS.EDIT)} canDelete={hasPermission(PERMISSIONS.COURSE_LESSONS.DELETE)}
                onOpenCreate={handleOpenCreateLesson} onViewLesson={s.setViewingLesson}
                onEditLesson={(l) => { s.setEditingLesson(l); s.lessonForm.reset({ name: l.attributes.name, content: l.attributes.content ?? "", order: l.attributes.order, duration_minutes: l.attributes.duration_minutes, is_published: l.attributes.is_published, video_url: l.attributes.video_url ?? "", video_file_id: l.attributes.video_file_id ?? null, thumbnail_file_id: l.attributes.thumbnail_file_id ?? null, resource_file_ids: l.attributes.resource_file_ids ?? [], course_id: s.courseId }); s.setIsLessonOpen(true); }}
                onDeleteLesson={s.setDelLessonId}
              />
            ) : (
              <CourseEnrollmentsTab
                enrollments={s.enrollments} lessons={s.lessons} canEnroll={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.CREATE)} canDelete={hasPermission(PERMISSIONS.COURSE_ENROLLMENTS.DELETE)}
                onOpenEnroll={() => { s.batchEnrollForm.reset({ course_id: s.courseId, member_ids: [], status: "active", enrolled_at: new Date().toISOString().split("T")[0], notify_students: true }); s.setIsEnrollOpen(true); }}
                onDeleteEnrollment={s.setDelEnrollId}
              />
            )}
          </div>
          <div className="lg:col-span-4 min-w-0">
            <CourseDetailSidebar course={s.course} enrollments={s.enrollments} onEditCourse={canEditCourse ? s.openEditCourse : undefined} />
          </div>
        </div>

        <LessonViewDialog isOpen={Boolean(s.viewingLesson)} onOpenChange={(o) => !o && s.setViewingLesson(null)} lesson={s.viewingLesson ? { id: s.viewingLesson.id, ...s.viewingLesson.attributes } : null} />
        <LessonFormDialog isOpen={s.isLessonOpen} onOpenChange={s.setIsLessonOpen} form={s.lessonForm} onSubmit={s.onLessonSubmit} selected={s.editingLesson} onReset={() => s.setEditingLesson(null)} hideCourseId hideTrigger churchId={s.course.attributes.church_id} courseName={s.course.attributes.name} nextOrder={nextLessonOrder} enrolledCount={s.enrollments.length} />
        <CourseBatchEnrollDialog isOpen={s.isEnrollOpen} onOpenChange={s.setIsEnrollOpen} form={s.batchEnrollForm} onSubmit={s.onBatchEnrollSubmit} existingEnrollments={s.enrollments} courseName={s.course.attributes.name} churchId={s.course.attributes.church_id} />
        <CourseFormDialog isOpen={s.isEditCourseOpen} onOpenChange={s.setIsEditCourseOpen} form={s.courseForm} onSubmit={s.onCourseSubmit} selected={s.course} onReset={s.openEditCourse} hideTrigger />
        <CourseDeleteDialog open={s.isDelCourseOpen} onOpenChange={s.setIsDelCourseOpen} title={s.t("common.delete")} description={s.t("schools.detail.delete_lesson_desc")} onConfirm={s.onConfirmDeleteCourse} isLoading={s.isCourseMutating} />
        <CourseDeleteDialog open={Boolean(s.delLessonId)} onOpenChange={(o) => !o && s.setDelLessonId(null)} title={s.t("schools.detail.delete_lesson_title")} description={s.t("schools.detail.delete_lesson_desc")} onConfirm={async () => { if (s.delLessonId) { await s.deleteLesson.mutateAsync(s.delLessonId); s.setDelLessonId(null); } }} isLoading={s.isLessonLoading} />
        <CourseDeleteDialog open={Boolean(s.delEnrollId)} onOpenChange={(o) => !o && s.setDelEnrollId(null)} title={s.t("schools.detail.delete_enrollment_title")} description={s.t("schools.detail.delete_enrollment_desc")} onConfirm={async () => { if (s.delEnrollId) { await s.deleteEnrollment.mutateAsync(s.delEnrollId); s.setDelEnrollId(null); } }} isLoading={s.isEnrollLoading} />
      </div>
    </LayoutPage>
  );
}
