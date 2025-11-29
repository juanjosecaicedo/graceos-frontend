import { NextRequest, NextResponse } from "next/server";
import { cronQueue } from "@/services/cron/cronQueue";
import { cronJobsRegistry } from "@/services/cron/registry";

/**
 * POST /api/cron/setup
 * Setup or reconfigure all cron jobs
 */
export async function POST(request: NextRequest) {
  try {
    console.log('[API] Setting up cron jobs...');

    // Remove existing cron jobs first (to avoid duplicates)
    const existingJobs = await cronQueue.getRepeatableJobs();

    for (const job of existingJobs) {
      await cronQueue.removeCronJob(job.name, job.pattern);
    }

    // Add all cron jobs
    for (const job of cronJobsRegistry) {
      await cronQueue.addCronJob({
        name: job.config.name,
        pattern: job.config.pattern,
        // Add other config properties if needed
      });
    }

    // Get updated list
    const jobs = await cronQueue.getRepeatableJobs();

    return NextResponse.json({
      success: true,
      message: 'Cron jobs configured successfully',
      jobs: jobs.map(job => ({
        name: job.name,
        pattern: job.pattern,
        nextRun: new Date(job.next).toISOString(),
      })),
    });
  } catch (error) {
    console.error('[API] Error setting up cron jobs:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
