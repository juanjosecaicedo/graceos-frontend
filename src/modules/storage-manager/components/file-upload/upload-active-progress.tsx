"use client";

import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  activeCount: number;
  averageProgress: number;
}

export function UploadActiveProgress({ activeCount, averageProgress }: Props) {
  const { t } = useTranslation();
  if (activeCount === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl border border-primary/20 bg-primary/5 shadow-xs animate-in fade-in duration-200">
      <div className="flex items-center gap-2.5">
        <Loader2 className="size-4 animate-spin text-primary shrink-0" />
        <span className="text-xs font-semibold text-primary">
          {t("storage_manager.uploading_count", { count: activeCount })}
        </span>
      </div>
      <div className="flex items-center gap-3 w-full sm:w-64">
        <Progress value={averageProgress} className="h-2 flex-1" />
        <span className="text-xs font-bold text-primary shrink-0">{averageProgress}%</span>
      </div>
    </div>
  );
}

