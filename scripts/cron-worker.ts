import { cronWorker } from "@/services/cron/cronWorker";
import { sendServiceRemindersJob } from "@/services/cron/jobs/sendServiceReminders";
import { sendBirthdayEmailsJob } from "@/services/cron/jobs/sendBirthdayEmails";

/**
 * Cron Worker Script
 * This script starts the cron worker and registers all job handlers
 * 
 * Usage: pnpm cron:worker
 */

async function main() {
  console.log('🚀 Starting Cron Worker...');

  try {
    // Register all job handlers
    console.log('📝 Registering job handlers...');

    cronWorker.registerHandler('send-service-reminders', sendServiceRemindersJob);
    cronWorker.registerHandler('send-birthday-emails', sendBirthdayEmailsJob);

    // Add more handlers here as needed
    // cronWorker.registerHandler('cleanup-old-data', cleanupOldDataJob);

    console.log('✅ All job handlers registered');

    // Start the worker
    await cronWorker.start();

    console.log('✅ Cron Worker is running and listening for jobs...');
    console.log('Press Ctrl+C to stop');

  } catch (error) {
    console.error('❌ Error starting cron worker:', error);
    process.exit(1);
  }
}

main();
