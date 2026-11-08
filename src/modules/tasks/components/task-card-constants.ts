import { TaskHealth, TaskPriority } from "../types";

export const HEALTH_CONFIG: Record<
  TaskHealth,
  { dotColor: string; defaultLabel: string }
> = {
  not_started: {
    dotColor: "bg-zinc-400 dark:bg-zinc-500",
    defaultLabel: "tasks.health.not_started",
  },
  on_track: {
    dotColor: "bg-emerald-500",
    defaultLabel: "tasks.health.on_track",
  },
  at_risk: {
    dotColor: "bg-amber-500",
    defaultLabel: "tasks.health.at_risk",
  },
  blocked: {
    dotColor: "bg-rose-500",
    defaultLabel: "tasks.health.blocked",
  },
  waiting: {
    dotColor: "bg-purple-500",
    defaultLabel: "tasks.health.waiting",
  },
};

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { className: string; flagColor: string; defaultLabel: string }
> = {
  low: {
    className:
      "text-zinc-600 bg-zinc-100 border-zinc-200/80 dark:text-zinc-400 dark:bg-zinc-800/60 dark:border-zinc-700",
    flagColor: "text-zinc-400 dark:text-zinc-500",
    defaultLabel: "tasks.priority.low",
  },
  medium: {
    className:
      "text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/40 dark:border-blue-800/60",
    flagColor: "text-blue-500",
    defaultLabel: "tasks.priority.medium",
  },
  high: {
    className:
      "text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800/60",
    flagColor: "text-amber-500",
    defaultLabel: "tasks.priority.high",
  },
  urgent: {
    className:
      "text-rose-700 bg-rose-50 border-rose-200/80 dark:text-rose-300 dark:bg-rose-950/40 dark:border-rose-800/60 font-semibold",
    flagColor: "text-rose-500",
    defaultLabel: "tasks.priority.urgent",
  },
};

export function getRelationAttributes<T>(rel: unknown): T | null {
  if (!rel || typeof rel !== "object") return null;
  if ("data" in rel && rel.data && typeof rel.data === "object" && "attributes" in rel.data) {
    return (rel.data as { attributes: T }).attributes;
  }
  if ("attributes" in rel) {
    return (rel as { attributes: T }).attributes;
  }
  return null;
}

