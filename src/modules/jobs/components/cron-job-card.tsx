import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Play, Calendar } from "lucide-react";
import { CronJob } from "../types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface CronJobCardProps {
  job: CronJob;
  onTrigger: (jobName: string) => void;
  isTriggering: boolean;
}

export function CronJobCard({ job, onTrigger, isTriggering }: CronJobCardProps) {
  const nextRunDate = parseISO(job.nextRun);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{formatJobName(job.name)}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              <code className="text-xs bg-muted px-2 py-0.5 rounded">{job.pattern}</code>
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Activo
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Próxima ejecución:</span>
            </div>
            <div className="text-right">
              <div className="font-medium">
                {format(nextRunDate, "dd/MM/yyyy HH:mm", { locale: es })}
              </div>
              <div className="text-xs text-muted-foreground">{job.nextRunRelative}</div>
            </div>
          </div>

          <Button
            onClick={() => onTrigger(job.name)}
            disabled={isTriggering}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <Play className="h-4 w-4 mr-2" />
            {isTriggering ? "Ejecutando..." : "Ejecutar Ahora"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function formatJobName(name: string): string {
  const names: Record<string, string> = {
    "send-service-reminders": "Recordatorios de Servicios",
    "send-birthday-emails": "Felicitaciones de Cumpleaños",
    "cleanup-old-data": "Limpieza de Datos Antiguos",
  };
  return names[name] || name;
}
