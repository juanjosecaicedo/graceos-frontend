import type { DailyVerseAssignmentStatus } from "../types";

export function getAssignmentStatusStyle(status: DailyVerseAssignmentStatus): string {
  switch (status) {
    case "published":
      return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "approved":
      return "bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300";
    case "submitted":
      return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300";
    case "accepted":
      return "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300";
    case "notified":
      return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300";
    case "scheduled":
      return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200";
    case "changes_requested":
      return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300";
    case "rejected":
    case "expired":
      return "bg-red-100 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-300";
    case "reassigned":
    case "cancelled":
      return "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}
