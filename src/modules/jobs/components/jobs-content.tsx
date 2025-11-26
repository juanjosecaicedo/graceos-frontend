'use client'

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Settings, AlertCircle } from "lucide-react";
import { useJobs, useTriggerJob, useSetupJobs } from "../hooks/useJobs";
import { CronJobCard } from "./cron-job-card";
import { QueueStatusCard } from "./queue-status-card";
import { JobHistoryTable } from "./job-history-table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function JobsContent() {
  const { toast } = useToast();
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [triggeringJob, setTriggeringJob] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useJobs(autoRefresh);
  const triggerJobMutation = useTriggerJob();
  const setupJobsMutation = useSetupJobs();

  const handleTriggerJob = async (jobName: string) => {
    setTriggeringJob(jobName);
    try {
      const result = await triggerJobMutation.mutateAsync({ jobName });
      toast({
        title: "Job Ejecutado",
        description: result.message,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al ejecutar el job",
        variant: "destructive",
      });
    } finally {
      setTriggeringJob(null);
    }
  };

  const handleSetupJobs = async () => {
    try {
      const result = await setupJobsMutation.mutateAsync();
      toast({
        title: "Jobs Configurados",
        description: `${result.jobs?.length || 0} cron jobs configurados exitosamente`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al configurar jobs",
        variant: "destructive",
      });
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            No se pudieron cargar los cron jobs. Asegúrate de que el worker esté corriendo.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cron Jobs</h2>
          <p className="text-muted-foreground">
            Gestiona y monitorea tareas programadas en tiempo real
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={autoRefresh ? "default" : "outline"} className="gap-2">
            <div className={`h-2 w-2 rounded-full ${autoRefresh ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            {autoRefresh ? (
              <>
                Auto-refresh ON
                {data?.queueStatus && (data.queueStatus.active > 0 || data.queueStatus.waiting > 0) && (
                  <span className="text-xs opacity-75">(Fast)</span>
                )}
              </>
            ) : "Auto-refresh OFF"}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`} />
            {autoRefresh ? "Pausar" : "Reanudar"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refrescar
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleSetupJobs}
            disabled={setupJobsMutation.isPending}
          >
            <Settings className="h-4 w-4 mr-2" />
            {setupJobsMutation.isPending ? "Configurando..." : "Configurar Jobs"}
          </Button>
        </div>
      </div>

      {/* Queue Status */}
      {data?.queueStatus && <QueueStatusCard status={data.queueStatus} />}

      {/* Cron Jobs Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Cron Jobs Activos</CardTitle>
          <CardDescription>
            {data?.cronJobs.length || 0} job(s) configurado(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              <RefreshCw className="h-8 w-8 mx-auto mb-2 animate-spin" />
              <p>Cargando cron jobs...</p>
            </div>
          ) : data?.cronJobs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="mb-4">No hay cron jobs configurados</p>
              <Button onClick={handleSetupJobs} disabled={setupJobsMutation.isPending}>
                <Settings className="h-4 w-4 mr-2" />
                Configurar Ahora
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.cronJobs.map((job) => (
                <CronJobCard
                  key={job.name}
                  job={job}
                  onTrigger={handleTriggerJob}
                  isTriggering={triggeringJob === job.name}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job History */}
      {data && (
        <JobHistoryTable
          recentJobs={data.recentJobs}
          failedJobs={data.failedJobs}
        />
      )}
    </div>
  );
}
