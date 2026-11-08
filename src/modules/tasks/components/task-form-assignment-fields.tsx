"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Minus, Plus, UserCheck } from "lucide-react";
import { UserResource } from "@/modules/users/types";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";

interface TaskFormAssignmentFieldsProps {
  assignedTo: string;
  setAssignedTo: (val: string) => void;
  dueDate?: Date;
  setDueDate: (val?: Date) => void;
  completion: number;
  setCompletion: React.Dispatch<React.SetStateAction<number>>;
  users: UserResource[];
}

export function TaskFormAssignmentFields({
  assignedTo,
  setAssignedTo,
  dueDate,
  setDueDate,
  completion,
  setCompletion,
  users,
}: TaskFormAssignmentFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium">{t("tasks.form.owner")}</Label>
        <Select value={assignedTo} onValueChange={setAssignedTo}>
          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder={t("tasks.general.unassigned")} /></SelectTrigger>
          <SelectContent className="max-h-[220px]">
            <SelectItem value="none">
              <span className="flex items-center gap-2 text-muted-foreground italic">
                <UserCheck className="size-3.5" /><span>{t("tasks.general.unassigned")}</span>
              </span>
            </SelectItem>
            {users.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>
                <span className="flex items-center gap-2">
                  <UserAvatar name={u.attributes.name} avatar={u.attributes.avatar || undefined} className="size-5 text-[9px]" />
                  <span className="font-medium text-xs">{u.attributes.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">{t("tasks.form.due_date")}</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" className={cn("w-full h-9 justify-start text-left font-normal text-xs", !dueDate && "text-muted-foreground")}>
                <CalendarIcon className="mr-2 size-3.5" />
                {dueDate ? dueDate.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : <span>{t("tasks.form.pick_date")}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={dueDate} onSelect={setDueDate} /></PopoverContent>
          </Popover>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">{t("tasks.form.completion")}</Label>
          <div className="flex items-center rounded-md border border-input bg-transparent h-9 px-1">
            <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0 text-muted-foreground" onClick={() => setCompletion((prev) => Math.max(0, prev - 5))}>
              <Minus className="size-3.5" />
            </Button>
            <div className="flex-1 text-center font-mono text-xs font-semibold tabular-nums">{completion} %</div>
            <Button type="button" variant="ghost" size="icon" className="size-7 shrink-0 text-muted-foreground" onClick={() => setCompletion((prev) => Math.min(100, prev + 5))}>
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
