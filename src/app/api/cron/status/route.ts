import { NextRequest, NextResponse } from "next/server";
import { cronQueue } from "@/services/cron/cronQueue";

/**
 * GET /api/cron/status
 * Get status of all cron jobs and queue
 */
export async function GET(request: NextRequest) {
  try {
    const [repeatableJobs, queueStatus, recentJobs, failedJobs] = await Promise.all([
      cronQueue.getRepeatableJobs(),
      cronQueue.getQueueStatus(),
      cronQueue.getRecentJobs(5),
      cronQueue.getFailedJobs(5),
    ]);

    return NextResponse.json({
      success: true,
      cronJobs: repeatableJobs.map(job => ({
        name: job.name,
        pattern: job.pattern,
        nextRun: new Date(job.next).toISOString(),
        nextRunRelative: getRelativeTime(job.next),
      })),
      queueStatus,
      recentJobs: recentJobs.map(job => ({
        id: job.id,
        name: job.name,
        processedAt: job.processedOn ? new Date(job.processedOn).toISOString() : null,
        finishedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
      })),
      failedJobs: failedJobs.map(job => ({
        id: job.id,
        name: job.name,
        failedReason: job.failedReason,
        attemptsMade: job.attemptsMade,
        failedAt: job.failedReason ? new Date(job.processedOn || 0).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error('[API] Error getting cron status:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = timestamp - now;

  if (diff < 0) return 'Overdue';

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `in ${days} day${days > 1 ? 's' : ''}`;
  if (hours > 0) return `in ${hours} hour${hours > 1 ? 's' : ''}`;
  if (minutes > 0) return `in ${minutes} minute${minutes > 1 ? 's' : ''}`;

  return 'in less than a minute';
}
