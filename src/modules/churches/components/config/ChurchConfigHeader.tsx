"use client";

import Link from "next/link";
import { ArrowLeft, Loader2, Save, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  churchId: string | number;
  isPending: boolean;
}

export function ChurchConfigHeader({ churchId, isPending }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-2xs">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Settings2 className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground tracking-tight">{t("churches.config.title")}</h2>
          <p className="text-xs text-muted-foreground">{t("churches.config.description")}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button type="button" variant="outline" size="sm" asChild>
          <Link href={`/churches/${churchId}`}>
            <ArrowLeft className="size-4 mr-1.5" />{t("churches.config.btn_cancel")}
          </Link>
        </Button>
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? (
            <><Loader2 className="size-4 animate-spin mr-1.5" />{t("churches.config.btn_saving")}</>
          ) : (
            <><Save className="size-4 mr-1.5" />{t("churches.config.btn_save")}</>
          )}
        </Button>
      </div>
    </div>
  );
}
