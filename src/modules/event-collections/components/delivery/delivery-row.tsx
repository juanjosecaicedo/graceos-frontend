"use client";

import Link from "next/link";
import { MapPin, Truck } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { DeliveryMethodResource } from "../../types/delivery";
import { formatMoney } from "../../utils/format";

export function DeliveryRow({ method }: { method: DeliveryMethodResource }) {
  const { t, locale } = useTranslation();
  const { type, name, address, instructions, cost, is_active, church_name } = method.attributes;
  const Icon = type === "pickup" ? MapPin : Truck;
  const price = cost > 0 ? formatMoney(cost, locale) : t("eventCollections.delivery.free");

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
      <div className="flex min-w-0 flex-[1_1_280px] gap-3">
        <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-base font-semibold">{name}</p>
          <p className="text-muted-foreground">{type === "pickup" ? address : t("eventCollections.delivery.shipping_price", { price })}</p>
          {instructions && <p className="text-pretty text-muted-foreground">{instructions}</p>}
        </div>
      </div>
      <div className="flex-[1_1_160px] sm:max-w-52">
        <p className="font-medium">{church_name}</p>
        {!is_active && <p className="text-muted-foreground">{t("eventCollections.delivery.inactive")}</p>}
      </div>
      <PermissionGuard permissions={[PERMISSIONS.EVENT_COLLECTIONS.EDIT]}>
        <Button asChild variant="outline" className="h-11 w-full px-4 font-semibold sm:w-24">
          <Link href={`/${locale}/event-collections/delivery/${method.id}/edit`} aria-label={`${t("eventCollections.actions.edit")}: ${name}`}>{t("eventCollections.actions.edit")}</Link>
        </Button>
      </PermissionGuard>
    </li>
  );
}
