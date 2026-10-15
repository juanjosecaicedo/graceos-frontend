'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, CalendarDays } from "lucide-react";
import { formatCurrency } from "@/lib/helpers";

interface DonationStatsCardsProps {
  totalDonations?: string;
  monthlyIncome?: string;
  recordsTotal?: number;
  isLoading?: boolean;
}

export function DonationStatsCards({
  totalDonations,
  monthlyIncome,
  recordsTotal,
  isLoading,
}: DonationStatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cargando...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Donaciones del Mes</CardTitle>
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(Number(monthlyIncome ?? 0))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Ingresos del mes en curso</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Recaudado</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(Number(totalDonations ?? 0))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Todos los registros</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Registros Totales</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{recordsTotal ?? 0}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {(recordsTotal ?? 0) === 1 ? "donativo registrado" : "donativos registrados"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
