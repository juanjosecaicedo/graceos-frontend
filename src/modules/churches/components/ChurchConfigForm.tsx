"use client";

import Link from "next/link";
import { FormProvider } from "react-hook-form";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { ChurchConfigHeader } from "./config/ChurchConfigHeader";
import { ChurchConfigTabs } from "./config/ChurchConfigTabs";
import { useChurchConfigState } from "./config/useChurchConfigState";

interface ChurchConfigFormProps {
  churchId: string | number;
}

export function ChurchConfigForm({ churchId }: ChurchConfigFormProps) {
  const { form, onSubmit, isPending, metasLoading, templates, isLoadingTemplates, t } = useChurchConfigState(churchId);

  if (metasLoading) {
    return (
      <Card className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      </Card>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        <ChurchConfigHeader churchId={churchId} isPending={isPending} />
        <ChurchConfigTabs templates={templates} isLoadingTemplates={isLoadingTemplates} />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" asChild>
            <Link href={`/churches/${churchId}`}>{t("churches.config.btn_cancel")}</Link>
          </Button>
          <Button type="submit" disabled={isPending} className="min-w-[140px]">
            {isPending ? (
              <><Loader2 className="size-4 animate-spin mr-1.5" />{t("churches.config.btn_saving")}</>
            ) : (
              <><Save className="size-4 mr-1.5" />{t("churches.config.btn_save")}</>
            )}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
