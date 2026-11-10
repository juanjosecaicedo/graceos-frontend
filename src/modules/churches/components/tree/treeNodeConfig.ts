import { Building2, GitFork, Globe2, MapPin, Users } from "lucide-react";

export const TYPE_CONFIG: Record<string, { key: string; icon: typeof Building2; badgeClass: string }> = {
  church: {
    key: "churches.types.church",
    icon: Building2,
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  child_church: {
    key: "churches.types.child_church",
    icon: GitFork,
    badgeClass: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  },
  mission_field: {
    key: "churches.types.mission_field",
    icon: Globe2,
    badgeClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  },
  cell: {
    key: "churches.types.cell",
    icon: Users,
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  preaching_point: {
    key: "churches.types.preaching_point",
    icon: MapPin,
    badgeClass: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  },
};

export const STATUS_CONFIG: Record<string, { key: string; dotClass: string }> = {
  active: { key: "churches.statuses.active", dotClass: "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" },
  development: { key: "churches.statuses.development", dotClass: "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" },
  inactive: { key: "churches.statuses.inactive", dotClass: "bg-slate-400" },
  closed: { key: "churches.statuses.closed", dotClass: "bg-rose-500" },
};
