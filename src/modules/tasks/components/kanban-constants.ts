import { TaskStatus } from "../types";

export const COLUMN_KEYS: TaskStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
];

export const COLUMN_THEME: Record<
  TaskStatus,
  {
    bgClass: string;
    borderClass: string;
    badgeClass: string;
    quickAddClass: string;
  }
> = {
  backlog: {
    bgClass: "bg-zinc-500/[0.04] dark:bg-zinc-900/40",
    borderClass: "border-zinc-200/80 dark:border-zinc-800/60",
    badgeClass:
      "bg-background text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
    quickAddClass:
      "hover:bg-zinc-200/40 dark:hover:bg-zinc-800/40 border-zinc-300/60 dark:border-zinc-700/60",
  },
  todo: {
    bgClass: "bg-amber-500/[0.05] dark:bg-amber-950/20",
    borderClass: "border-amber-200/80 dark:border-amber-900/40",
    badgeClass:
      "bg-background text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    quickAddClass:
      "hover:bg-amber-200/40 dark:hover:bg-amber-900/30 border-amber-300/60 dark:border-amber-800/60",
  },
  in_progress: {
    bgClass: "bg-blue-500/[0.05] dark:bg-blue-950/20",
    borderClass: "border-blue-200/80 dark:border-blue-900/40",
    badgeClass:
      "bg-background text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    quickAddClass:
      "hover:bg-blue-200/40 dark:hover:bg-blue-900/30 border-blue-300/60 dark:border-blue-800/60",
  },
  in_review: {
    bgClass: "bg-purple-500/[0.05] dark:bg-purple-950/20",
    borderClass: "border-purple-200/80 dark:border-purple-900/40",
    badgeClass:
      "bg-background text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    quickAddClass:
      "hover:bg-purple-200/40 dark:hover:bg-purple-900/30 border-purple-300/60 dark:border-purple-800/60",
  },
  done: {
    bgClass: "bg-emerald-500/[0.05] dark:bg-emerald-950/20",
    borderClass: "border-emerald-200/80 dark:border-emerald-900/40",
    badgeClass:
      "bg-background text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    quickAddClass:
      "hover:bg-emerald-200/40 dark:hover:bg-emerald-900/30 border-emerald-300/60 dark:border-emerald-800/60",
  },
};

