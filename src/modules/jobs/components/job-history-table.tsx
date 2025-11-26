import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobExecution, FailedJob } from "../types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface JobHistoryTableProps {
  recentJobs: JobExecution[];
  failedJobs: FailedJob[];
}

export function JobHistoryTable({ recentJobs, failedJobs }: JobHistoryTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Ejecuciones</CardTitle>
        <CardDescription>Últimas ejecuciones y errores</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="recent" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="recent">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Recientes ({recentJobs.length})
            </TabsTrigger>
            <TabsTrigger value="failed">
              <XCircle className="h-4 w-4 mr-2" />
              Fallidos ({failedJobs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recent" className="mt-4">
            {recentJobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No hay ejecuciones recientes</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job</TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead>Iniciado</TableHead>
                      <TableHead>Finalizado</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{formatJobName(job.name)}</TableCell>
                        <TableCell className="font-mono text-xs">{job.id.substring(0, 8)}</TableCell>
                        <TableCell>
                          {job.processedAt
                            ? format(parseISO(job.processedAt), "dd/MM/yyyy HH:mm:ss", { locale: es })
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {job.finishedAt
                            ? format(parseISO(job.finishedAt), "dd/MM/yyyy HH:mm:ss", { locale: es })
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Completado
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="failed" className="mt-4">
            {failedJobs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-2 opacity-50 text-green-500" />
                <p>¡No hay jobs fallidos! 🎉</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job</TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead>Razón del Fallo</TableHead>
                      <TableHead>Intentos</TableHead>
                      <TableHead>Fecha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {failedJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-medium">{formatJobName(job.name)}</TableCell>
                        <TableCell className="font-mono text-xs">{job.id.substring(0, 8)}</TableCell>
                        <TableCell className="max-w-xs truncate text-xs" title={job.failedReason}>
                          {job.failedReason}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{job.attemptsMade}/3</Badge>
                        </TableCell>
                        <TableCell>
                          {job.failedAt
                            ? format(parseISO(job.failedAt), "dd/MM/yyyy HH:mm:ss", { locale: es })
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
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
