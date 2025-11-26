import { Job } from "bullmq";
import { CronJobData } from "../cronQueue";
import { ServiceNotificationService } from "@/modules/services/services/serviceNotificationService";

/**
 * Cron job to send service reminders
 * Runs daily at 10:00 AM to send reminders for tomorrow's services
 */
export async function sendServiceRemindersJob(job: Job<CronJobData>): Promise<void> {
  console.log('[SendServiceReminders] Starting job execution...');

  try {
    const result = await ServiceNotificationService.sendServiceReminders();

    if (result.success && result.stats) {
      console.log('[SendServiceReminders] Job completed successfully:', {
        servicesProcessed: result.stats.servicesProcessed,
        totalRecipients: result.stats.totalRecipients,
        totalQueued: result.stats.totalQueued,
        errors: result.stats.errors,
      });

      // Update job progress
      await job.updateProgress({
        servicesProcessed: result.stats.servicesProcessed,
        totalRecipients: result.stats.totalRecipients,
        totalQueued: result.stats.totalQueued,
        errors: result.stats.errors,
      });
    } else {
      console.log('[SendServiceReminders] Job completed with message:', result.message);
    }
  } catch (error) {
    console.error('[SendServiceReminders] Job failed:', error);
    throw error;
  }
}

/**
 * Configuration for the service reminders cron job
 */
export const serviceRemindersCronConfig = {
  name: 'send-service-reminders' as const,
  pattern: '0 10 * * *', // Every day at 10:00 AM
  description: 'Send service reminders for tomorrow\'s services',
};
