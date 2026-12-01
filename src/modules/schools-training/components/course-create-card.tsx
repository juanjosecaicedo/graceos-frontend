"use client";

import { Plus } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface CourseCreateCardProps {
  onClick: () => void;
}

export function CourseCreateCard({ onClick }: CourseCreateCardProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={onClick}
      className="group border-2 border-dashed border-border/80 hover:border-emerald-600/50 hover:bg-emerald-500/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[340px] w-full"
    >
      <div className="size-11 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
        <Plus className="size-5" />
      </div>
      <h3 className="text-sm font-bold text-foreground">
        {t("schools.card.create_card_title")}
      </h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-[210px] leading-relaxed">
        {t("schools.card.create_card_description")}
      </p>
    </button>
  );
}
