"use client";

import type { DailyVerseSingleStats } from "../../types";
import { VerseCommentsCard } from "./VerseCommentsCard";
import { VerseEngagementCard } from "./VerseEngagementCard";
import { VerseSummaryCard } from "./VerseSummaryCard";

interface Props {
  dailyVerseId: string;
  summaryHtml?: string | null;
  stats?: DailyVerseSingleStats;
  canModerate: boolean;
}

/** Summary (third story), reactions breakdown and comment moderation of a verse. */
export function VerseEngagementSection({ dailyVerseId, summaryHtml, stats, canModerate }: Props) {
  return (
    <div className="space-y-4">
      {summaryHtml && <VerseSummaryCard html={summaryHtml} />}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {stats?.engagement && (
          <div className="lg:col-span-5">
            <VerseEngagementCard
              engagement={stats.engagement}
              hiddenComments={stats.hidden_comments_count ?? 0}
            />
          </div>
        )}
        <div className={stats?.engagement ? "lg:col-span-7" : "lg:col-span-12"}>
          <VerseCommentsCard dailyVerseId={dailyVerseId} canModerate={canModerate} />
        </div>
      </div>
    </div>
  );
}
