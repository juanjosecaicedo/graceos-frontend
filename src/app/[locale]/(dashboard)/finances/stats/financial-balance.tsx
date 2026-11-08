"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useExpensesStats } from "@/modules/expenses/hooks/useExpensesQueries";
import { useIncomeStats } from "@/modules/incomes/hooks/useIncomeQueries";
import { useTranslation } from "@/context/i18n-context";
import { getHealthStatus } from "./financial-health-helper";

export default function FinancialBalance({ churchId, year }: { churchId?: number; year?: number }) {
  const { t } = useTranslation();
  const { data: expensesStats } = useExpensesStats({ churchId, year });
  const { data: incomesStats } = useIncomeStats({ churchId, year });

  const balance = useMemo(() => {
    if (!expensesStats || !incomesStats) {
      return { difference: 0, percentageDifference: 0, incomePercentage: 0, expensePercentage: 0 };
    }
    const incomeTotal = incomesStats.data?.total_all_time ?? 0;
    const expenseTotal = expensesStats.data?.total_all_time ?? 0;
    const diff = incomeTotal - expenseTotal;
    const pctDiff = incomeTotal > 0 ? (diff / incomeTotal) * 100 : 0;
    const total = incomeTotal + expenseTotal;
    const incPct = total > 0 ? (incomeTotal / total) * 100 : 0;

    return { difference: diff, percentageDifference: pctDiff, incomePercentage: incPct, expensePercentage: 100 - incPct };
  }, [expensesStats, incomesStats]);

  const ratio = balance.difference / (incomesStats?.data?.total_all_time || 1) || 0;
  const health = getHealthStatus(ratio, t);
  const HealthIcon = health.icon;

  return (
    <Card className="transition-all">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t("finances.balance.title")}</CardTitle>
            <CardDescription>{t("finances.balance.description")}</CardDescription>
          </div>
          <Badge variant="outline" className={`${health.color} text-white border-0 px-3 py-1`}>
            <HealthIcon className="w-3 h-3 mr-1" />
            {health.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center space-y-1">
          <p className="text-sm text-muted-foreground">{t("finances.balance.net_balance")}</p>
          <p className={`text-3xl font-bold ${balance.difference >= 0 ? "text-green-600" : "text-red-600"}`}>
            ${balance.difference.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            {balance.difference >= 0 ? t("finances.balance.surplus") : t("finances.balance.deficit")}{" "}
            {Math.abs(Number(Math.round(balance.percentageDifference)))}%
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{t("finances.balance.incomes")}</span>
                <span className="text-success font-semibold">${(incomesStats?.data?.total_all_time ?? 0).toLocaleString()}</span>
              </div>
              <div className="h-5 bg-muted rounded-xl overflow-hidden">
                <div className="h-full bg-green-600 transition-all duration-500 flex items-center justify-end pr-2" style={{ width: `${balance.incomePercentage}%` }}>
                  <span className="text-xs font-medium text-white">{balance.incomePercentage.toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{t("finances.balance.expenses")}</span>
                <span className="text-destructive font-semibold">-${(expensesStats?.data?.total_all_time ?? 0).toLocaleString()}</span>
              </div>
              <div className="h-5 bg-muted rounded-xl overflow-hidden">
                <div className="h-full bg-destructive transition-all duration-500 flex items-center justify-end pr-2" style={{ width: `${balance.expensePercentage}%` }}>
                  <span className="text-xs font-medium text-white">{balance.expensePercentage.toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
