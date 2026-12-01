"use client";

import { useTranslation } from "@/context/i18n-context";
import { CourseDetailTab } from "../../hooks/useCourseDetailPageState";

interface Props {
  active: CourseDetailTab;
  counts: Partial<Record<CourseDetailTab, number>>;
  tabs: CourseDetailTab[];
  onChange: (tab: CourseDetailTab) => void;
}

const LABELS: Record<CourseDetailTab, string> = {
  lessons: "schools.tabs.program_short",
  enrollments: "schools.tabs.enrollments_short",
  assessments: "schools.tabs.assessments",
  discussion: "schools.tabs.discussion",
};

/** Program, students, evaluations and discussion of a course. */
export function CourseDetailTabs({ active, counts, tabs, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div role="tablist" className="flex items-center gap-6 overflow-x-auto border-b border-border/70">
      {tabs.map((tab) => {
        const isActive = active === tab;
        const count = counts[tab];
        return (
          <button
            key={tab} type="button" role="tab" aria-selected={isActive} onClick={() => onChange(tab)}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 pb-3 text-xs font-semibold transition-colors sm:text-sm ${isActive ? "border-emerald-700 text-foreground dark:border-emerald-500" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <span>{t(LABELS[tab])}</span>
            {count !== undefined && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${isActive ? "bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
