"use client";

import { useEventCollections } from "../hooks/useEventCollections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Wallet, ShoppingCart, Calendar, Info } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

import { useTranslation } from "@/context/i18n-context";

export function EventCollectionList() {
  const { data, isLoading } = useEventCollections();
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[200px] w-full rounded-xl bg-slate-900/50" />
        ))}
      </div>
    );
  }

  const eventCollections = data?.data || [];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {eventCollections.map((eventCollection: any) => (
        <Card key={eventCollection.id} className="group relative overflow-hidden">

          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold tracking-tight">
              {eventCollection.title}
            </CardTitle>
            <Badge
              variant="outline"
              className={eventCollection.isActive ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500" : "border-slate-700 bg-slate-800 text-slate-400"}
            >
              {eventCollection.isActive ? t("eventCollections.list.active") : t("eventCollections.list.inactive")}
            </Badge>
          </CardHeader>

          <CardContent className="pt-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">{t("eventCollections.list.total_goal")}</span>
              <div className="text-3xl font-bold text-gray-600">{formatPrice(eventCollection.totalAmount)}</div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Calendar className="h-4 w-4" />
                <span>{t("eventCollections.list.created")}: {new Date(eventCollection.createdAt).toLocaleDateString()}</span>
              </div>

              {eventCollection.allowInstallments && (
                <div className="flex items-center gap-2 text-sm text-emerald-400/80">
                  <Info className="h-4 w-4" />
                  <span>{t("eventCollections.list.allow_installments")}</span>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Link href={`/event-collections/${eventCollection.id}`} className="w-full">
                <Button variant="secondary" size="sm" className="w-full bg-gray-800 hover:bg-gray-700 text-gray-200">
                  <Wallet className="mr-2 h-4 w-4" />
                  {t("eventCollections.list.payments")}
                </Button>
              </Link>
              <Button variant="secondary" size="sm" className="bg-gray-800 hover:bg-gray-700 text-gray-200">
                <ShoppingCart className="mr-2 h-4 w-4" />
                {t("eventCollections.list.sales")}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card className="flex h-full min-h-[240px] cursor-pointer flex-col items-center justify-center border-dashed bg-transparent transition-all hover:bg-primary group">
        <div className="flex flex-col items-center gap-4 group-hover:text-slate-300">
          <div className="rounded-full border p-4 transition-transform group-hover:scale-110">
            <Plus className="h-8 w-8" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">{t("eventCollections.list.new_eventCollection")}</p>
            <p className="text-xs">{t("eventCollections.list.new_eventCollection_desc")}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
