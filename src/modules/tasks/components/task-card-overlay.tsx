"use client";

import React from "react";
import { TaskResource } from "../types";
import { TaskCard } from "./task-card";

interface TaskCardOverlayProps {
  task: TaskResource;
}

export function TaskCardOverlay({ task }: TaskCardOverlayProps) {
  return (
    <div className="w-[280px] pointer-events-none rotate-2 scale-105 shadow-2xl transition-transform">
      <TaskCard task={task} className="border-primary/50 shadow-xl bg-card/95 backdrop-blur-xs" />
    </div>
  );
}
