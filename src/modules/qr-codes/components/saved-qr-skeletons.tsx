"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCode } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function SavedQrLoadingSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/80 shadow-2xs">
          <CardHeader className="pb-2 flex flex-col gap-1.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-32 w-full rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-8 flex-1 rounded-lg" />
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function SavedQrEmptyState() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground bg-muted/20 border border-dashed border-border rounded-xl">
      <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
        <QrCode className="size-6 opacity-50" />
      </div>
      <p className="font-semibold text-foreground text-sm">
        {t("qr-codes.saved.empty_title")}
      </p>
      <p className="text-xs text-muted-foreground mt-0.5">
        {t("qr-codes.saved.empty_desc")}
      </p>
    </div>
  );
}

