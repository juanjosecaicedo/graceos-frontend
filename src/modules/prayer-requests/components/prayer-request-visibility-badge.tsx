"use client";

import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestVisibility } from "../types";

const VISIBILITY_CONFIG: Record<
  PrayerRequestVisibility,
  { className: string; Icon: typeof Eye }
> = {
  public: {
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30",
    Icon: Eye,
  },
  anonymous: {
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
    Icon: EyeOff,
  },
  pastoral_only: {
    className: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30",
    Icon: Lock,
  },
};

export function PrayerRequestVisibilityBadge({
  visibility,
}: {
  visibility: PrayerRequestVisibility;
}) {
  const { t } = useTranslation();
  const cfg = VISIBILITY_CONFIG[visibility] ?? VISIBILITY_CONFIG.public;
  const { Icon } = cfg;

  return (
    <Badge variant="outline" className={`gap-1 ${cfg.className}`}>
      <Icon className="h-3 w-3" />
      {t(`prayer_requests.visibility.${visibility}`)}
    </Badge>
  );
}
