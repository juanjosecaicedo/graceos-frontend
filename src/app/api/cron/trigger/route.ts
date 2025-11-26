import { NextRequest, NextResponse } from "next/server";
import { cronQueue, CronJobType } from "@/services/cron/cronQueue";

/**
 * POST /api/cron/trigger
 * Manually trigger a cron job
 * 
 * Body: { jobName: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobName } = body;

    if (!jobName) {
      return NextResponse.json(
        {
          success: false,
          error: 'jobName is required',
        },
        { status: 400 }
      );
    }

    console.log(`[API] Manually triggering cron job: ${jobName}`);

    const jobId = await cronQueue.triggerJob(jobName as CronJobType);

    return NextResponse.json({
      success: true,
      message: `Job ${jobName} triggered successfully`,
      jobId,
    });
  } catch (error) {
    console.error('[API] Error triggering cron job:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
