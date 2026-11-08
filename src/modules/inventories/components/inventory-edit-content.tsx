"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { InventoryForm } from "./inventory-form";
import { useInventoryEditState } from "../hooks/useInventoryEditState";

interface Props {
  id: string | number;
}

export function InventoryEditContent({ id }: Props) {
  const s = useInventoryEditState(id);

  if (s.isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          <div className="grid grid-cols-2 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          <div className="grid grid-cols-3 gap-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!s.item) {
    return <div className="py-12 text-center text-sm text-muted-foreground">{s.t("inventories.not_found")}</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{s.t("inventories.edit_title")}</CardTitle>
        <CardDescription>{s.t("inventories.edit_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <InventoryForm
          key={String(id)} mode="edit" id={id}
          initialData={s.initialData} initialResponsibles={s.initialResponsibles}
          onSubmit={s.handleSubmit} isSubmitting={s.isSubmitting}
        />
      </CardContent>
    </Card>
  );
}
