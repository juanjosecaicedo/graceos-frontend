"use client";

import React from "react";
import { useInventoryTasks } from "../hooks/useInventoryMaintenancesQueries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  ListTodo,
  User,
} from "lucide-react";
import Link from "next/link";
import UserAvatar from "@/components/user-avatar";

interface InventoryTasksTabProps {
  inventoryId: string | number;
  onNewTaskClick?: () => void;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  backlog: { label: "Backlog", variant: "outline" },
  todo: { label: "Por Hacer", variant: "secondary" },
  in_progress: { label: "En Progreso", variant: "default" },
  in_review: { label: "En Revisión", variant: "secondary" },
  done: { label: "Completada", variant: "outline" },
};

const PRIORITY_CONFIG: Record<
  string,
  { label: string; color: string }
> = {
  low: { label: "Baja", color: "text-zinc-500" },
  medium: { label: "Media", color: "text-blue-600" },
  high: { label: "Alta", color: "text-amber-600" },
  urgent: { label: "Urgente", color: "text-rose-600" },
};

export function InventoryTasksTab({
  inventoryId,
  onNewTaskClick,
}: InventoryTasksTabProps) {
  const { data: tasksResponse, isLoading } = useInventoryTasks(inventoryId);

  const tasks = tasksResponse?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-3 pt-2">
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed rounded-xl bg-muted/10 space-y-3">
        <div className="size-10 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <ListTodo className="size-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold">Sin tareas de mantenimiento registradas</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Puedes generar tareas asignadas a miembros o técnicos al programar o registrar mantenimientos.
          </p>
        </div>
        {onNewTaskClick && (
          <Button variant="outline" size="sm" onClick={onNewTaskClick} className="text-xs gap-1.5 mt-2">
            <ListTodo className="size-3.5" />
            Programar Tarea
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground font-medium">
          {tasks.length} {tasks.length === 1 ? "tarea vinculada" : "tareas vinculadas"}
        </p>
        <Button variant="ghost" size="sm" asChild className="text-xs gap-1 text-primary h-8">
          <Link href="/tasks">
            <span>Ver tablero Kanban</span>
            <ExternalLink className="size-3" />
          </Link>
        </Button>
      </div>

      <div className="divide-y rounded-lg border bg-card">
        {tasks.map((task) => {
          const attr = task.attributes;
          const statusInfo = STATUS_CONFIG[attr.status] || {
            label: attr.status_label || attr.status,
            variant: "outline",
          };
          const priorityInfo = PRIORITY_CONFIG[attr.priority] || {
            label: attr.priority_label || attr.priority,
            color: "text-muted-foreground",
          };

          const assigneeResource = attr.assignee
            ? ("data" in attr.assignee ? attr.assignee.data : attr.assignee)
            : null;
          const assigneeAttr = assigneeResource?.attributes;

          return (
            <div
              key={task.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={statusInfo.variant} className="text-[10px] px-2 py-0">
                    {statusInfo.label}
                  </Badge>

                  <span className={`text-[11px] font-semibold flex items-center gap-1 ${priorityInfo.color}`}>
                    <Flag className="size-3" />
                    {priorityInfo.label}
                  </span>

                  {attr.tag && (
                    <span className="text-[11px] text-muted-foreground font-medium">
                      • {(attr.tag as any)?.data?.attributes?.name || "Mantenimiento"}
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-foreground truncate">
                  {attr.title}
                </p>

                {attr.description && (
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    {attr.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4 shrink-0 text-xs text-muted-foreground">
                {attr.due_date && (
                  <div className="flex items-center gap-1 text-[11px]">
                    <Calendar className="size-3" />
                    <span>{attr.due_date}</span>
                  </div>
                )}

                {assigneeAttr ? (
                  <div className="flex items-center gap-1.5">
                    <UserAvatar
                      avatar={assigneeAttr.avatar ?? undefined}
                      name={assigneeAttr.name}
                      className="size-5"
                    />
                    <span className="text-[11px] font-medium text-foreground max-w-[120px] truncate">
                      {assigneeAttr.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] text-muted-foreground italic">
                    Sin asignar
                  </span>
                )}

                <div className="w-16 hidden md:block">
                  <Progress value={attr.completion_percentage || 0} className="h-1.5" />
                  <span className="text-[9px] text-muted-foreground block text-right mt-0.5">
                    {attr.completion_percentage || 0}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
