"use client";

import { useMemo, useState } from "react";
import { CourseLessonResource, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { useLessonProgressList } from "@/modules/schools-training/hooks/useProgressQueries";
import { CourseLessonProgressRow } from "./course-lesson-progress-row";
import { CourseEnrollmentCertificateBadge } from "./course-enrollment-certificate-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UserAvatar from "@/components/user-avatar";
import { ChevronDown, ChevronUp, Search, Trash2, UserPlus, Users } from "lucide-react";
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
  const [search, setSearch] = useState("");
  const { data: progressData } = useLessonProgressList({ perPage: 200 });
  const allProgress = progressData?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? enrollments.filter((e) => (e.attributes.member_name || "").toLowerCase().includes(q)) : enrollments;
  }, [enrollments, search]);

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-64">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("schools.detail.search_students")} className="pl-9 h-9 rounded-xl bg-card text-xs" />
        </div>
        {canEnroll && (
          <Button size="sm" onClick={onOpenEnroll} className="gap-1.5 text-xs h-9 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shrink-0">
            <UserPlus className="size-4" />{t("schools.enrollments.batch_title")}
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center border rounded-2xl bg-card">
          <Users className="size-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">{search ? t("schools.detail.no_students_found") : t("schools.enrollments.empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((enr) => {
            const enrollmentId = Number(enr.id);
            const isExpanded = expandedId === enrollmentId;
            const progressVal = Math.min(100, Math.max(0, parseFloat(enr.attributes.progress) || 0));
            const studentProgress = allProgress.filter((p) => p.attributes.enrollment_id === enrollmentId);
            const name = enr.attributes.member_name || `#${enr.attributes.member_id}`;
            const isComplete = enr.attributes.status === "complete" || progressVal >= 100;

            return (
              <div key={enr.id} className="p-4 rounded-2xl border border-border/70 bg-card space-y-3 min-w-0 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <UserAvatar name={name} avatar={enr.attributes.member_avatar_url ?? undefined} className="size-9 shrink-0" initialsClassName="text-xs" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-foreground truncate">{name}</p>
                      <p className="text-xs text-muted-foreground">{t("schools.enrollments.enrolled_at")}: {enr.attributes.enrolled_at}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${isComplete ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>{t(`schools.enrollments.status_${enr.attributes.status}`)}</span>
                    <Button variant="ghost" size="sm" onClick={() => setExpandedId(isExpanded ? null : enrollmentId)} className="gap-1 text-xs h-8 px-2">{isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}</Button>
                    {canDelete && <Button variant="ghost" size="icon" onClick={() => onDeleteEnrollment(enr.id)} className="size-8 text-destructive hover:bg-destructive/10"><Trash2 className="size-3.5" /></Button>}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>{t("schools.enrollments.progress")}</span><span className="tabular-nums font-semibold text-foreground">{progressVal}%</span></div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-500" style={{ width: `${progressVal}%` }} /></div>
                </div>
                <CourseEnrollmentCertificateBadge certificate={enr.attributes.certificate} />
                {isExpanded && (
                  <div className="pt-2 border-t grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {lessons.map((lesson) => <CourseLessonProgressRow key={lesson.id} lesson={lesson} enrollmentId={enrollmentId} progressRecord={studentProgress.find((p) => p.attributes.lesson_id === Number(lesson.id))} />)}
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
