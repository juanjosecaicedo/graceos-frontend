"use client";

import { Lock, Search, X } from "lucide-react";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";

interface MatrixHeaderProps {
  search: string;
  onSearchChange: (val: string) => void;
}

export function MatrixSearchHeader({ search, onSearchChange }: MatrixHeaderProps) {
  const { t } = useTranslation();

  return (
    <CardHeader className="border-b border-border/40 pb-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="size-4 text-primary" />
            <span>{t("roles.matrix.title")}</span>
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {t("roles.matrix.description")}
          </CardDescription>
        </div>
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder={t("roles.matrix.search_placeholder")}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 text-xs h-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </CardHeader>
  );
}

