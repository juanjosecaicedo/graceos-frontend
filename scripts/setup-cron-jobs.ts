import { cronQueue } from "@/services/cron/cronQueue";
import { serviceRemindersCronConfig } from "@/services/cron/jobs/sendServiceReminders";
import { birthdayEmailsCronConfig } from "@/services/cron/jobs/sendBirthdayEmails";

/**
 * Setup Cron Jobs Script
 * This script configures all repeatable cron jobs
 * 
 * Usage: pnpm cron:setup
 */

async function main() {
  console.log('🚀 Setting up cron jobs...');

  try {
    // Get all existing repeatable jobs
    const existingJobs = await cronQueue.getRepeatableJobs();

    console.log('🧹 Removing existing cron jobs...');
    // Remove all existing repeatable jobs to avoid duplicates
    for (const job of existingJobs) {
      await cronQueue.removeCronJob(job.name, job.pattern);
    }
    console.log('');

    console.log('📝 Adding cron jobs...');

    // Add service reminders cron job
    await cronQueue.addCronJob({
      name: serviceRemindersCronConfig.name,
      pattern: serviceRemindersCronConfig.pattern,
    });
    console.log(`  ✓ Added: ${serviceRemindersCronConfig.name} (${serviceRemindersCronConfig.pattern})`);

    // Add birthday emails cron job
    await cronQueue.addCronJob({
      name: birthdayEmailsCronConfig.name,
      pattern: birthdayEmailsCronConfig.pattern,
    });
    console.log(`  ✓ Added: ${birthdayEmailsCronConfig.name} (${birthdayEmailsCronConfig.pattern})`);

    // Add more cron jobs here as needed
    // });

    console.log('\n✅ All cron jobs configured successfully!');
    console.log('\nConfigured jobs:');

    const jobs = await cronQueue.getRepeatableJobs();
    jobs.forEach(job => {
      const nextRun = new Date(job.next);
      console.log(`  - ${job.name}`);
      console.log(`    Pattern: ${job.pattern}`);
      console.log(`    Next run: ${nextRun.toLocaleString('es-ES')}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up cron jobs:', error);
    process.exit(1);
  }
}

main();
