"use client";

import Link from "next/link";
import { EventCollectionResource } from "../../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Info, Pencil, Trash2, Wallet } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { TFunction } from "@/context/i18n-context";

interface EventCollectionCardProps {
  ec: EventCollectionResource;
  onEdit: (ec: EventCollectionResource) => void;
  onDelete: (ec: EventCollectionResource) => void;
  t: TFunction;
}

export function EventCollectionCard({ ec, onEdit, onDelete, t }: EventCollectionCardProps) {
  const attrs = ec.attributes;

  return (
    <Card className="group relative overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold tracking-tight truncate pr-2">
          {attrs.name}
        </CardTitle>
        <Badge variant={attrs.is_active ? "default" : "secondary"}>
          {attrs.is_active ? t("eventCollections.list.active") : t("eventCollections.list.inactive")}
        </Badge>
      </CardHeader>

      <CardContent className="pt-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {t("eventCollections.list.total_goal")}
          </span>
          <div className="text-3xl font-bold">{formatPrice(parseFloat(attrs.total_amount))}</div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-4" aria-hidden="true" />
            <span>{t("eventCollections.list.created")}: {attrs.created_at}</span>
          </div>
          {attrs.allow_installments > 1 && (
            <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
              <Info className="size-4" aria-hidden="true" />
              <span>{attrs.allow_installments} {t("eventCollections.list.allow_installments")}</span>
            </div>
          )}
          {attrs.event?.data && (
            <p className="text-xs text-muted-foreground truncate">{attrs.event.data.attributes.title}</p>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="secondary" size="sm" className="flex-1" asChild>
            <Link href={`/event-collections/${ec.id}`}>
              <Wallet data-icon="inline-start" aria-hidden="true" />
              {t("eventCollections.list.payments")}
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label={t("eventCollections.list.edit_aria", { name: attrs.name })}
            onClick={() => onEdit(ec)}
          >
            <Pencil data-icon="inline-start" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label={t("eventCollections.list.delete_aria", { name: attrs.name })}
            onClick={() => onDelete(ec)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 data-icon="inline-start" aria-hidden="true" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
