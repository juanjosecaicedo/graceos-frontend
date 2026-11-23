"use client";

import { useState } from "react";
import { CourseLessonResource, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useLessonProgressList } from "@/modules/schools-training/hooks/useProgressQueries";
import { CourseLessonProgressRow } from "./course-lesson-progress-row";
import { CourseEnrollmentCertificateBadge } from "./course-enrollment-certificate-badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Trash2, UserPlus, Users } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface CourseEnrollmentsTabProps {
  enrollments: CourseEnrollmentResource[];
  lessons: CourseLessonResource[];
  canEnroll: boolean;
  canDelete: boolean;
  onOpenEnroll: () => void;
  onDeleteEnrollment: (enrollmentId: number | string) => void;
}

export function CourseEnrollmentsTab({
  enrollments, lessons, canEnroll, canDelete, onOpenEnroll, onDeleteEnrollment,
}: CourseEnrollmentsTabProps) {
  const { t } = useTranslation();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const { data: progressData } = useLessonProgressList({ perPage: 200 });
  const allProgress = progressData?.data || [];

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{t("schools.enrollments.title")}</h3>
        {canEnroll && (
          <Button size="sm" onClick={onOpenEnroll} className="gap-1.5 text-xs h-8 shrink-0">
            <UserPlus className="size-3.5" />
            {t("schools.detail.enroll_student")}
          </Button>
        )}
      </div>

      {enrollments.length === 0 ? (
        <div className="p-8 text-center border rounded-xl bg-card">
          <Users className="size-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">{t("schools.enrollments.empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {enrollments.map((enr) => {
            const enrollmentId = Number(enr.id);
            const isExpanded = expandedId === enrollmentId;
            const progressVal = parseFloat(enr.attributes.progress) || 0;
            const studentProgress = allProgress.filter((p) => p.attributes.enrollment_id === enrollmentId);

            return (
              <div key={enr.id} className="p-4 rounded-xl border bg-card space-y-3 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground break-words">{enr.attributes.member_name || `#${enr.attributes.member_id}`}</p>
                    <p className="text-xs text-muted-foreground">{t("schools.enrollments.enrolled_at")}: {enr.attributes.enrolled_at}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant={enr.attributes.status === "complete" ? "default" : "secondary"} className="text-xs">{t(`schools.enrollments.status_${enr.attributes.status}`)}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => setExpandedId(isExpanded ? null : enrollmentId)} aria-label={isExpanded ? t("schools.detail.hide_progress") : t("schools.detail.toggle_progress")} className="gap-1 text-xs h-8 px-2">{isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}</Button>
                    {canDelete && <Button variant="ghost" size="icon" onClick={() => onDeleteEnrollment(enr.id)} aria-label={t("common.delete")} className="size-8 text-destructive hover:bg-destructive/10"><Trash2 className="size-3.5" /></Button>}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>{t("schools.enrollments.progress")}</span><span>{progressVal}%</span></div>
                  <Progress value={progressVal} className="h-2" />
                </div>
                <CourseEnrollmentCertificateBadge certificate={enr.attributes.certificate} />
                {isExpanded && (
                  <div className="pt-2 border-t space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">{t("schools.tabs.lessons")}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {lessons.map((lesson) => (
                        <CourseLessonProgressRow key={lesson.id} lesson={lesson} enrollmentId={enrollmentId} progressRecord={studentProgress.find((p) => p.attributes.lesson_id === Number(lesson.id))} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
