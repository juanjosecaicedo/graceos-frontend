"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { Plus, ShoppingCart, Wallet } from "lucide-react";
import { TFunction } from "@/context/i18n-context";
import { EventCollectionAttributes, EventCollectionStats } from "../../types";

interface EventCollectionStatsCardsProps {
  attrs: EventCollectionAttributes;
  stats?: EventCollectionStats;
  t: TFunction;
}

export function EventCollectionStatsCards({
  attrs,
  stats,
  t,
}: EventCollectionStatsCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {t("eventCollections.details.collection_goal")}
          </CardTitle>
          <Wallet className="size-4 text-muted-foreground" aria-hidden="true" />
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
          <Plus className="size-4 text-muted-foreground" aria-hidden="true" />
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
          <ShoppingCart className="size-4 text-muted-foreground" aria-hidden="true" />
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
  );
}
