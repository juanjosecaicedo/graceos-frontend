"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { TrackingQueue } from "../hooks/useSpiritualTrackingState";
import type { SpiritualTrackingSummary } from "../types";

interface TrackingQueuesProps {
  summary: SpiritualTrackingSummary;
  value: TrackingQueue;
  onChange: (queue: TrackingQueue) => void;
}

/** Who to look after first: each queue is a group that needs a different kind of care. */
export function TrackingQueues({ summary, value, onChange }: TrackingQueuesProps) {
  const { t } = useTranslation();
  const queues: { key: TrackingQueue; count: number }[] = [
    { key: "all", count: summary.total_members },
    { key: "without_participation", count: summary.without_participation },
    { key: "not_baptized", count: summary.not_baptized_members },
    { key: "unassigned", count: summary.levels.unassigned },
  ];

  return (
    <div
      role="group"
      aria-label={t("spiritual_tracking_page.queues.label")}
      className="-mx-1 flex min-w-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none]"
    >
      {queues.map(({ key, count }) => (
        <Button
          key={key}
          type="button"
          variant={value === key ? "default" : "outline"}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="h-10 shrink-0 rounded-full px-4"
        >
          {t(`spiritual_tracking_page.queues.${key}`)}
          <span className="tabular-nums opacity-80">{count}</span>
        </Button>
      ))}
    </div>
  );
}
