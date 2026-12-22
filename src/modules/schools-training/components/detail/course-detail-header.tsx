"use client";

import { CourseResource, CourseLessonResource, CourseEnrollmentResource, CourseLevel } from "@/modules/schools-training/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/user-avatar";
import { ArrowLeft, Eye, GraduationCap, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { CourseDetailKpis } from "./course-detail-kpis";

const HERO_THEMES: Record<CourseLevel, { bg: string; pill: string; icon: string }> = {
  basic: { bg: "bg-sky-500/12 dark:bg-sky-500/15", pill: "bg-sky-500/15 text-sky-700 dark:text-sky-300", icon: "text-sky-600/85 dark:text-sky-400" },
  intermediate: { bg: "bg-amber-500/15 dark:bg-amber-500/15", pill: "bg-amber-500/15 text-amber-800 dark:text-amber-300", icon: "text-amber-700/85 dark:text-amber-400" },
  advanced: { bg: "bg-violet-500/12 dark:bg-violet-500/15", pill: "bg-violet-500/15 text-violet-700 dark:text-violet-300", icon: "text-violet-600/85 dark:text-violet-400" },
};

interface CourseDetailHeaderProps {
  course: CourseResource;
  lessons: CourseLessonResource[];
  enrollments: CourseEnrollmentResource[];
  onStudentView?: () => void;
  onEditCourse?: () => void;
  onDeleteCourse?: () => void;
}

export function CourseDetailHeader({ course, lessons, enrollments, onStudentView, onEditCourse, onDeleteCourse }: CourseDetailHeaderProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { name, description, level, status, is_public_to_members, is_under_construction, thumbnail_file, tutors = [] } = course.attributes;
  const theme = HERO_THEMES[level] || HERO_THEMES.basic;
  const isActive = status === "active";
  const primaryTutor = tutors[0];
  const tutorNames = tutors.map((tu) => tu.full_name).join(", ");
  const visKey = is_public_to_members ? "schools.card.public_to_members" : "schools.card.private_to_members";

  return (
    <div className="space-y-3 min-w-0">
      <div className="flex items-center justify-end">
        <button type="button" onClick={() => router.push(`/${locale}/schools-training`)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer">
          <ArrowLeft className="size-3.5" />{t("schools.detail.back_to_catalog")}
        </button>
      </div>
      <div className="rounded-2xl border border-border/70 bg-card shadow-xs overflow-hidden min-w-0">
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0 flex-1">
            <div className={`relative size-28 sm:size-32 rounded-2xl overflow-hidden shrink-0 p-3 flex flex-col justify-between select-none ${theme.bg}`} style={{ backgroundImage: "radial-gradient(currentColor 0.75px, transparent 0.75px)", backgroundSize: "12px 12px" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {thumbnail_file?.url && <img src={thumbnail_file.url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <span className="px-2.5 py-0.5 rounded-full bg-background/90 backdrop-blur-xs text-[11px] font-semibold shadow-2xs w-fit relative z-10 text-foreground">{t(visKey)}</span>
              {!thumbnail_file?.url && <GraduationCap className={`size-20 absolute -right-2 -bottom-3 stroke-[1.5] ${theme.icon}`} />}
            </div>
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${theme.pill}`}>{t(`schools.levels.${level}`)}</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${isActive ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
                  <span className={`size-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-muted-foreground"}`} />{t(`schools.status.${status}`)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px] font-medium">{t(visKey)}</span>
                {is_under_construction && <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-semibold">{t("schools.card.under_construction")}</span>}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">{name}</h2>
              {description ? (
                <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed break-words">{description}</p>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  {t("schools.detail.no_description_yet")}{" "}
                  {onEditCourse && <button type="button" onClick={onEditCourse} className="not-italic font-semibold text-emerald-700 dark:text-emerald-400 underline underline-offset-2 hover:text-emerald-800 cursor-pointer">{t("schools.detail.add_description")}</button>}
                </p>
              )}
              <div className="flex items-center gap-2.5 pt-1 min-w-0">
                {primaryTutor ? <UserAvatar name={primaryTutor.full_name} color={primaryTutor.color || undefined} avatar={primaryTutor.avatar_url ?? undefined} className="size-7 shrink-0" initialsClassName="text-[11px]" /> : <div className="size-7 rounded-full border border-dashed border-muted-foreground/50 flex items-center justify-center text-xs text-muted-foreground shrink-0">?</div>}
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground leading-none">{t("schools.card.instructor_label")}</p>
                  <p className={`text-xs font-semibold truncate mt-0.5 ${primaryTutor ? "text-foreground" : "text-amber-600 dark:text-amber-400"}`}>{primaryTutor ? tutorNames : t("schools.card.unassigned_instructor")}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 shrink-0">
            {onStudentView && <Button variant="outline" size="sm" onClick={onStudentView} className="gap-1.5 rounded-xl text-xs h-9 bg-card"><Eye className="size-3.5" />{t("schools.detail.student_view")}</Button>}
            <div className="flex items-center gap-1.5">
              {onEditCourse && <Button variant="outline" size="sm" onClick={onEditCourse} className="gap-1.5 rounded-xl text-xs h-9 bg-card"><Pencil className="size-3.5" />{t("schools.detail.edit_course")}</Button>}
              {(onEditCourse || onDeleteCourse) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="size-9 rounded-xl bg-card"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onEditCourse && <DropdownMenuItem onClick={onEditCourse}><Pencil className="size-4 mr-2" />{t("schools.detail.edit_course")}</DropdownMenuItem>}
                    {onDeleteCourse && <DropdownMenuItem className="text-destructive" onClick={onDeleteCourse}><Trash2 className="size-4 mr-2" />{t("common.delete")}</DropdownMenuItem>}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
        <CourseDetailKpis lessons={lessons} enrollments={enrollments} />
      </div>
    </div>
  );
}
