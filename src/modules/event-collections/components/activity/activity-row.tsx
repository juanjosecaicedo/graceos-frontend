"use client";

import { useState } from "react";
import { DataTableDeleteDialog } from "@/components/data-table/data-table-delete-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { useMoneyMutations } from "../../hooks/useMoneyMutations";
import type { ActivityAttributes } from "../../types/money";
import { describeLines, formatMoment, formatMoney } from "../../utils/format";
import { BalanceDialog } from "./balance-dialog";

const STATUS_COLOR = { paid: "text-primary dark:text-green-400", debt: "text-amber-700 dark:text-amber-400", voided: "text-muted-foreground" };

interface Props {
  collectionId: string;
  record: ActivityAttributes;
  canPay: boolean;
  canVoid: boolean;
}

export function ActivityRow({ collectionId, record, canPay, canVoid }: Props) {
  const { t, locale } = useTranslation();
  const [dialog, setDialog] = useState<"pay" | "void" | null>(null);
  const { annul } = useMoneyMutations(collectionId);
  const { kind, status, total, balance, payment_method, lines, notes, created_at } = record;
  const person = record.person ?? t("eventCollections.activity.no_name");
  const details = [formatMoment(created_at, locale, t), payment_method && t(`eventCollections.methods.${payment_method}`).toLowerCase()];
  const close = () => setDialog(null);

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5">
      <div className="min-w-0 flex-[1_1_240px]">
        <p className="font-semibold">{person}</p>
        <p className="text-muted-foreground">{kind === "sale" ? describeLines(lines) : notes ?? t("eventCollections.activity.contribution")}</p>
        <p className="text-muted-foreground">{details.filter(Boolean).join(", ")}</p>
      </div>
      <div className="flex-[0_0_130px] sm:text-right">
        <p className={cn("text-base font-semibold tabular-nums", status === "voided" && "text-muted-foreground line-through")}>{formatMoney(total, locale)}</p>
        <p className={cn("font-medium tabular-nums", STATUS_COLOR[status])}>{t(`eventCollections.activity.status.${status}`, { amount: formatMoney(balance, locale) })}</p>
      </div>
      <div className="flex flex-[1_1_100%] gap-2 empty:hidden sm:flex-[0_0_210px] sm:justify-end sm:empty:block">
        {canPay && status === "debt" && (
          <Button variant="outline" className="h-11 font-semibold sm:h-10" aria-label={t("eventCollections.activity.collect_from", { person })} onClick={() => setDialog("pay")}>{t("eventCollections.activity.collect")}</Button>
        )}
        {canVoid && status !== "voided" && (
          <Button variant="ghost" className="h-11 text-muted-foreground first:max-sm:-ml-2.5 sm:h-10" aria-label={t("eventCollections.activity.void_of", { person })} disabled={annul.isPending} onClick={() => setDialog("void")}>{t("eventCollections.activity.void")}</Button>
        )}
      </div>
      <BalanceDialog open={dialog === "pay"} onClose={close} collectionId={collectionId} saleId={record.record_id} balance={balance} person={person} />
      <DataTableDeleteDialog
        open={dialog === "void"}
        onOpenChange={(open) => !open && close()}
        onConfirm={() => annul.mutate(record)}
        title={`eventCollections.void.${kind}_title`}
        description={`eventCollections.void.${kind}_description`}
        confirmButtonText={`eventCollections.void.${kind}_confirm`}
      />
    </li>
  );
}
