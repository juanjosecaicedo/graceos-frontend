"use client";

import Link from "next/link";
import { useEventCollection, useEventCollectionStats } from "../hooks/useEventCollections";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, History, Package, ShoppingCart } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionItemsTable } from "@/modules/event-collection-items/components";
import { EventCollectionPaymentsTable } from "@/modules/event-collection-payments/components";
import { EventCollectionSalesTable } from "@/modules/event-collection-sales/components";
import { EventCollectionStatsCards } from "./details/EventCollectionStatsCards";

export function EventCollectionDetails({ id }: { id: number }) {
  const { data: response, isLoading } = useEventCollection(id);
  const { data: stats } = useEventCollectionStats(id);
  const { t } = useTranslation();

  if (isLoading || !response?.data) {
    return (
      <div className="space-y-6" role="status" aria-label={t("common.loading")}>
        <Skeleton className="h-12 w-1/3" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const ec = response.data;
  const attrs = ec.attributes;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="outline" size="icon" asChild aria-label={t("common.back_to_list")}>
            <Link href="/event-collections">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{attrs.name}</h1>
              <Badge variant={attrs.is_active ? "default" : "secondary"}>
                {attrs.is_active ? t("eventCollections.list.active") : t("eventCollections.list.inactive")}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {attrs.description ?? t("eventCollections.details.financial_management")}
            </p>
            {attrs.event?.data && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Calendar className="size-3" aria-hidden="true" />
                {attrs.event.data.attributes.title}
              </p>
            )}
          </div>
        </div>
      </div>

      <Separator />

      <EventCollectionStatsCards attrs={attrs} stats={stats} t={t} />

      <Tabs defaultValue="payments" className="w-full">
        <TabsList>
          <TabsTrigger value="payments">
            <History data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.details.payments")}
          </TabsTrigger>
          <TabsTrigger value="items">
            <Package data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.details.inventory")}
          </TabsTrigger>
          <TabsTrigger value="sales">
            <ShoppingCart data-icon="inline-start" aria-hidden="true" />
            {t("eventCollections.details.sales")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="payments" className="mt-6">
          <EventCollectionPaymentsTable event_collection_id={parseInt(ec.id)} />
        </TabsContent>
        <TabsContent value="items" className="mt-6">
          <EventCollectionItemsTable event_collection_id={parseInt(ec.id)} />
        </TabsContent>
        <TabsContent value="sales" className="mt-6">
          <EventCollectionSalesTable event_collection_id={parseInt(ec.id)} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
