import { cronQueue } from "@/services/cron/cronQueue";
import { serviceRemindersCronConfig } from "@/services/cron/jobs/sendServiceReminders";

/**
 * Setup Cron Jobs Script
 * This script configures all repeatable cron jobs
 * 
 * Usage: pnpm cron:setup
 */

async function main() {
  console.log('🚀 Setting up cron jobs...');

  try {
    // Remove existing cron jobs first (to avoid duplicates)
    console.log('🧹 Removing existing cron jobs...');
    const existingJobs = await cronQueue.getRepeatableJobs();

    for (const job of existingJobs) {
      await cronQueue.removeCronJob(job.name, job.pattern);
      console.log(`  ✓ Removed: ${job.name}`);
    }

    // Add all cron jobs
    console.log('\n📝 Adding cron jobs...');

    // 1. Service Reminders - Daily at 10:00 AM
    await cronQueue.addCronJob({
      name: serviceRemindersCronConfig.name,
      pattern: serviceRemindersCronConfig.pattern,
    });
    console.log(`  ✓ Added: ${serviceRemindersCronConfig.name} (${serviceRemindersCronConfig.pattern})`);

    // Add more cron jobs here as needed
    // await cronQueue.addCronJob({
    //   name: 'send-birthday-emails',
    //   pattern: '0 8 * * *', // Daily at 8:00 AM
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
