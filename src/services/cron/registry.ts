import { CronJobHandler } from "./cronWorker";
import { CronJobConfig } from "./cronQueue";

// Import job definitions
import { sendBirthdayEmailsJob, birthdayEmailsCronConfig } from "./jobs/sendBirthdayEmails";
import { sendServiceRemindersJob, serviceRemindersCronConfig } from "./jobs/sendServiceReminders";

export interface CronJobDefinition {
    config: Omit<CronJobConfig, 'data' | 'options'> & {
        data?: any;
        options?: any;
    };
    handler: CronJobHandler;
}

export const cronJobsRegistry: CronJobDefinition[] = [
    {
        config: birthdayEmailsCronConfig,
        handler: sendBirthdayEmailsJob,
    },
    {
        config: serviceRemindersCronConfig,
        handler: sendServiceRemindersJob,
    },
];
