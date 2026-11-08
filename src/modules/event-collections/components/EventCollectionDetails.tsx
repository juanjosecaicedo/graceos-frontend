"use client";

import { useEventCollection, useEventCollectionStats } from "../hooks/useEventCollections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import {
  Wallet,
  ShoppingCart,
  Plus,
  ArrowLeft,
  History,
  Package,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionItemsTable } from "@/modules/event-collection-items/components";
import { EventCollectionPaymentsTable } from "@/modules/event-collection-payments/components";
import { EventCollectionSalesTable } from "@/modules/event-collection-sales/components";

export function EventCollectionDetails({ id }: { id: number }) {
  const { data: response, isLoading } = useEventCollection(id);
  const { data: stats } = useEventCollectionStats(id);
  const { t } = useTranslation();

  if (isLoading || !response?.data) {
    return (
      <div
        className="space-y-6"
        role="status"
        aria-label={t("common.loading")}
      >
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
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Button
            variant="outline"
            size="icon"
            asChild
            aria-label={t("common.back_to_list")}
          >
            <Link href="/event-collections">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">
                {attrs.name}
              </h1>
              <Badge variant={attrs.is_active ? "default" : "secondary"}>
                {attrs.is_active
                  ? t("eventCollections.list.active")
                  : t("eventCollections.list.inactive")}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {attrs.description ??
                t("eventCollections.details.financial_management")}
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

      {/* Stats cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {t("eventCollections.details.collection_goal")}
            </CardTitle>
            <Wallet
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatPrice(parseFloat(attrs.total_amount))}
            </div>
            {attrs.allow_installments > 1 && (
              <p className="mt-2 text-sm text-muted-foreground">
                {t("eventCollections.details.up_to_installments", {
                  count: attrs.allow_installments,
                })}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {t("eventCollections.details.total_collected")}
            </CardTitle>
            <Plus
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatPrice(stats?.collected_amount ?? attrs.collected_amount ?? 0)}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("eventCollections.details.contributions")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {t("eventCollections.details.sales_income")}
            </CardTitle>
            <ShoppingCart
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatPrice(stats?.sales_revenue ?? 0)}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("eventCollections.details.items_sold")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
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
          <EventCollectionPaymentsTable
            event_collection_id={parseInt(ec.id)}
          />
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
