import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useExpensesStats } from "@/modules/expenses/hooks/useExpensesQueries";
import { useIncomeStats } from "@/modules/incomes/hooks/useIncomeQueries";
import { useMemo } from "react";

export default function FinancialBalance({ churchId, year }: { churchId?: number; year?: number }) {

  const { data: expensesStats, isLoading: loadingExpensesStats } = useExpensesStats({ churchId, year })
  const { data: incomesStats, isLoading: loadingIncomesStats } = useIncomeStats({ churchId, year })

  const balance = useMemo(() => {
    if (!expensesStats || !incomesStats) {
      return {
        difference: 0,
        percentageDifference: 0,
        incomePercentage: 0,
        expensePercentage: 0
      }
    }

    const incomeTotal = incomesStats.data?.current_month.total ?? 0
    const expenseTotal = expensesStats.data?.current_month.total ?? 0
    const difference = incomeTotal - expenseTotal
    const percentageDifference = incomeTotal > 0 ? (difference / incomeTotal) * 100 : 0

    const incomePercentage = (incomeTotal + expenseTotal) > 0
      ? (incomeTotal / (incomeTotal + expenseTotal)) * 100
      : 0

    return {
      difference,
      percentageDifference,
      incomePercentage,
      expensePercentage: 100 - incomePercentage
    }
  }, [expensesStats, incomesStats])

  const getHealthStatus = () => {
    const ratio = balance.difference / (incomesStats?.data?.current_month?.total || 1) || 0;
    if (ratio >= 0.2) return { label: "Excelente", color: "bg-green-600", icon: TrendingUp };
    if (ratio >= 0.1) return { label: "Bueno", color: "bg-green-600", icon: TrendingUp };
    if (ratio >= 0) return { label: "Estable", color: "bg-warning", icon: Minus };
    if (ratio >= -0.1) return { label: "Cuidado", color: "bg-warning", icon: TrendingDown };
    return { label: "Crítico", color: "bg-destructive", icon: TrendingDown };
  };

  const health = getHealthStatus();
  const HealthIcon = health.icon;

  return (
    <Card className="transition-all">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Balance Financiero</CardTitle>
            <CardDescription>Comparación de ingresos vs gastos</CardDescription>
          </div>
          <Badge
            variant="outline"
            className={`${health.color} text-white border-0 px-3 py-1`}
          >
            <HealthIcon className="w-3 h-3 mr-1" />
            {health.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Balance Amount */}
        <div className="text-center space-y-1">
          <p className="text-sm text-muted-foreground">Balance Neto</p>
          <p className={`text-3xl font-bold ${balance.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${balance.difference.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            {balance.difference >= 0 ? 'Superávit' : 'Déficit'} del {Math.abs(Number(Math.round(balance.percentageDifference)))}%
          </p>
        </div>

        {/* Visual Bar Comparison */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Ingresos</span>
                <span className="text-success font-semibold">${(incomesStats?.data?.current_month?.total ?? 0).toLocaleString()}</span>
              </div>
              <div className="h-5 bg-muted rounded-xl overflow-hidden">
                <div
                  className="h-full bg-green-600 transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${balance.incomePercentage}%` }}
                >
                  <span className="text-xs font-medium text-white">
                    {balance.incomePercentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Gastos</span>
                <span className="text-destructive font-semibold">${(expensesStats?.data?.current_month?.total ?? 0).toLocaleString()}</span>
              </div>
              <div className="h-5 bg-muted rounded-xl overflow-hidden">
                <div
                  className="h-full bg-destructive transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${balance.expensePercentage}%` }}
                >
                  <span className="text-xs font-medium text-white">
                    {balance.expensePercentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}