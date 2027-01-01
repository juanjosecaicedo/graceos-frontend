"use client";

import { format } from "date-fns";
import { enUS, es } from "date-fns/locale";
import { useTranslation } from "@/context/i18n-context";
import type { CollectionAttributes } from "../../types";
import { formatMoney } from "../../utils/format";

export function ClosedNotice({ collection: { closed_at, registered_income } }: { collection: CollectionAttributes }) {
  const { t, locale } = useTranslation();
  const date = closed_at && format(new Date(closed_at), "d MMM yyyy", { locale: locale === "es" ? es : enUS });

  return (
    <p className="rounded-xl bg-muted px-4 py-3 text-pretty">
      <strong className="font-semibold">{date ? t("eventCollections.close.closed_on", { date }) : t("eventCollections.close.closed")}</strong>{" "}
      {registered_income > 0 && t("eventCollections.close.registered", { amount: formatMoney(registered_income, locale) })}
    </p>
  );
}
