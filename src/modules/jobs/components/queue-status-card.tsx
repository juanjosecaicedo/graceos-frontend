import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { QueueStatus } from "../types";

interface QueueStatusCardProps {
  status: QueueStatus;
}

export function QueueStatusCard({ status }: QueueStatusCardProps) {
  const stats = [
    {
      label: "En Espera",
      value: status.waiting,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      label: "Activos",
      value: status.active,
      icon: Loader2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      animate: status.active > 0,
    },
    {
      label: "Completados",
      value: status.completed,
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      label: "Fallidos",
      value: status.failed,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      label: "Programados",
      value: status.delayed,
      icon: Activity,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado de la Cola</CardTitle>
        <CardDescription>Estadísticas en tiempo real</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={`${stat.bgColor} rounded-lg p-4 flex flex-col items-center justify-center space-y-2`}
              >
                <Icon
                  className={`h-6 w-6 ${stat.color} ${stat.animate ? "animate-spin" : ""}`}
                />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground text-center">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
