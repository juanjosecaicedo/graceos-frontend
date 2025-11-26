import { Job } from "bullmq";
import { CronJobData } from "../cronQueue";
import { DateService } from "@/modules/core/services/dateService";

/**
 * Cron job handler for sending birthday emails
 * Executes daily to send birthday greetings to members
 */
export async function sendBirthdayEmailsJob(job: Job<CronJobData>): Promise<void> {
  console.log('[SendBirthdayEmails] Starting birthday emails job...');

  try {
    const { MemberService } = await import("@/modules/members/services/memberService");

    // Get today's date in YYYY-MM-DD format (timezone-aware)
    const today = await DateService.format(undefined, 'yyyy-MM-dd');

    console.log(`[SendBirthdayEmails] Sending birthday emails for date: ${today} `);

    // Send birthday emails for today
    // churchIds is undefined to send to all churches
    const result = await MemberService.sendBirthdayEmails([today]);

    console.log('[SendBirthdayEmails] Birthday emails job completed:', {
      totalChurches: result.totalChurches,
      totalMembers: result.totalMembers,
      queued: result.queued,
      errors: result.errors.length,
    });

    // Update job progress
    await job.updateProgress({
      totalChurches: result.totalChurches,
      totalMembers: result.totalMembers,
      queued: result.queued,
      errors: result.errors.length,
    });

    if (result.errors.length > 0) {
      console.warn('[SendBirthdayEmails] Some emails failed:', result.errors);
    }

  } catch (error) {
    console.error('[SendBirthdayEmails] Failed to send birthday emails:', error);
    throw error;
  }
}

/**
 * Configuration for the birthday emails cron job
 * Runs daily at 8:00 AM
 */
export const birthdayEmailsCronConfig = {
  name: 'send-birthday-emails' as const,
  pattern: '0 8 * * *', // Every day at 8:00 AM
  description: 'Sends birthday greetings to members who have birthdays today',
};
