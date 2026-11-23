import { Bell, Calendar, Clock, Church, Users, BookOpen, LucideIcon } from "lucide-react";

export interface NotificationTypeStyle {
  icon: LucideIcon;
  color: string;
}

export function getNotificationIcon(type: string): NotificationTypeStyle {
  if (type.includes("DailyVerse") || type.includes("daily_verse")) {
    return {
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    };
  }
  if (type.includes("event") || type.includes("Event")) {
    return {
      icon: Calendar,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    };
  }
  if (type.includes("Appointment")) {
    return {
      icon: Clock,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    };
  }
  if (type.includes("Service")) {
    return {
      icon: Church,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    };
  }
  if (type.includes("Volunteer")) {
    return {
      icon: Users,
      color: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    };
  }
  return {
    icon: Bell,
    color: "bg-primary/10 text-primary border-primary/20",
  };
}
