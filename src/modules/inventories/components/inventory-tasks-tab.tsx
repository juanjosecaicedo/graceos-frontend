"use client";

import { useInventoryTasks } from "../hooks/useInventoryMaintenancesQueries";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, ListTodo } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import { InventoryTaskItem } from "./inventory-task-item";

interface InventoryTasksTabProps {
  inventoryId: string | number;
  onNewTaskClick?: () => void;
}

export function InventoryTasksTab({ inventoryId, onNewTaskClick }: InventoryTasksTabProps) {
  const { t, locale } = useTranslation();
  const { data: tasksResponse, isLoading } = useInventoryTasks(inventoryId);
  const tasks = tasksResponse?.data || [];

  if (isLoading) {
    return (
      <div className="space-y-3 pt-2" aria-busy="true">
        <Skeleton className="h-16 w-full rounded-lg" /><Skeleton className="h-16 w-full rounded-lg" /><Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 px-4 border border-dashed rounded-xl bg-muted/10 space-y-3">
        <div className="size-10 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <ListTodo className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold">{t("inventories.tasks.empty.title")}</p>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">{t("inventories.tasks.empty.description")}</p>
        </div>
        {onNewTaskClick && (
          <Button variant="outline" size="sm" onClick={onNewTaskClick} className="text-xs gap-1.5 mt-2">
            <ListTodo className="size-3.5" aria-hidden="true" />{t("inventories.tasks.schedule_task")}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground font-medium">
          {tasks.length === 1 ? t("inventories.tasks.linked_count_one", { count: tasks.length }) : t("inventories.tasks.linked_count_other", { count: tasks.length })}
        </p>
        <Button variant="ghost" size="sm" asChild className="text-xs gap-1 text-primary h-8">
          <Link href={`/${locale}/tasks`}>
            <span>{t("inventories.tasks.view_kanban")}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="divide-y rounded-lg border bg-card">
        {tasks.map((task) => (
          <InventoryTaskItem key={task.id} task={task} locale={locale} t={t} />
        ))}
      </div>
    </div>
  );
}
