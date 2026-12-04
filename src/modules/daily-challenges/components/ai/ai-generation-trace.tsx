"use client";

import { CircleAlertIcon, CircleCheckIcon, CircleIcon, LoaderCircleIcon, SparklesIcon } from "lucide-react";
import {
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger,
  TraceDescription, TraceIcon, TraceLine, TraceTitle,
} from "@/components/ui/trace";
import { useTranslation } from "@/context/i18n-context";
import { AiGenerationStatus } from "@/modules/ai/types";

type StepState = "done" | "running" | "pending" | "error";

const STEPS = ["context", "writing", "checking"] as const;

/** Which step is current for each server status. The model call is the long one. */
function stepStates(status: AiGenerationStatus): StepState[] {
  switch (status) {
    case "pending": return ["running", "pending", "pending"];
    case "processing": return ["done", "running", "pending"];
    case "completed": return ["done", "done", "done"];
    case "failed": return ["done", "error", "pending"];
  }
}

function StepIcon({ state }: { state: StepState }) {
  if (state === "running") return <LoaderCircleIcon className="animate-spin" />;
  if (state === "error") return <CircleAlertIcon />;
  return state === "done" ? <CircleCheckIcon /> : <CircleIcon />;
}

/** AI Elements "Task": shows what the AI is doing while the screen polls. */
export function AiGenerationTrace({ status, durationMs }: { status: AiGenerationStatus; durationMs?: number | null }) {
  const { t } = useTranslation();
  const states = stepStates(status);
  const running = status === "pending" || status === "processing";
  const lineStatus = (state: StepState) => (state === "done" ? undefined : state);

  return (
    <Trace aria-live="polite">
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status={running ? "running" : status === "failed" ? "error" : undefined}>
            <TraceIcon><SparklesIcon /></TraceIcon>
            <TraceTitle>{t(`daily_challenges.ai.trace.title_${running ? "running" : status}`)}</TraceTitle>
            {durationMs ? <TraceDescription>{t("daily_challenges.ai.trace.seconds", { s: Math.round(durationMs / 1000) })}</TraceDescription> : null}
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {STEPS.map((step, index) => (
              <TraceLine key={step} status={lineStatus(states[index])}>
                <TraceIcon><StepIcon state={states[index]} /></TraceIcon>
                <TraceTitle>{t(`daily_challenges.ai.trace.${step}`)}</TraceTitle>
              </TraceLine>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
