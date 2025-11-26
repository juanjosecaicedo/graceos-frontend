import { Queue, Worker, QueueEvents, Job, JobsOptions } from "bullmq";
import RedisClient from "@/lib/redis/client";

export type CronJobType =
  | 'send-service-reminders'
  | 'send-birthday-emails'
  | 'cleanup-old-data';

export interface CronJobData {
  jobType: CronJobType;
  executedAt: Date;
}

export interface CronJobConfig {
  name: CronJobType;
  pattern: string; // Cron pattern (e.g., '0 10 * * *' for daily at 10:00 AM)
  data?: any;
  options?: Partial<JobsOptions>;
}

interface CronJobInfo {
  id: string;
  name: CronJobType;
  pattern: string;
  next: number; // Next execution timestamp
}

class CronQueue {
  private queue: Queue<CronJobData>;
  private events: QueueEvents;
  private readonly queueName = "cron-queue";
  private isShuttingDown = false;

  constructor() {
    if (typeof window !== 'undefined') {
      throw new Error('[CronQueue] Cannot initialize on client side');
    }

    const connection = RedisClient.getConnectionOptions();

    // Initialize Queue
    this.queue = new Queue<CronJobData>(this.queueName, {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { count: 100, age: 7 * 24 * 3600 }, // Keep last 100 or 7 days
        removeOnFail: { count: 500, age: 30 * 24 * 3600 }, // Keep failures for 30 days
      }
    });

    // Initialize Events
    this.events = new QueueEvents(this.queueName, { connection });

    this.setupEventHandlers();
    this.setupGracefulShutdown();
  }

  private setupEventHandlers(): void {
    this.events.on("waiting", ({ jobId }) => {
      console.log(`⏳[CronQueue] Job ${jobId} waiting`);
    });

    this.events.on("active", ({ jobId }) => {
      console.log(`⚙️[CronQueue] Job ${jobId} started`);
    });

    this.events.on("completed", ({ jobId }) => {
      console.log(`✅[CronQueue] Job ${jobId} completed`);
    });

    this.events.on("failed", ({ jobId, failedReason }) => {
      console.error(`❌[CronQueue] Job ${jobId} failed: `, failedReason);
    });
  }

  private setupGracefulShutdown(): void {
    const shutdown = async () => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;

      console.log('[CronQueue] Starting graceful shutdown...');

      try {
        await this.queue.close();
        await this.events.close();
        console.log('✅ [CronQueue] Shutdown completed');
      } catch (err) {
        console.error('❌ [CronQueue] Error during shutdown:', err);
      }
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }

  /**
   * Add or update a repeatable cron job
   */
  async addCronJob(config: CronJobConfig): Promise<void> {
    if (this.isShuttingDown) {
      throw new Error('Queue is shutting down, cannot add new jobs');
    }

    try {
      console.log(`[CronQueue] Adding cron job: ${config.name} with pattern: ${config.pattern} `);

      await this.queue.add(
        config.name,
        {
          jobType: config.name,
          executedAt: new Date(),
          ...config.data,
        },
        {
          repeat: {
            pattern: config.pattern,
          },
          ...config.options,
        }
      );

      console.log(`✅[CronQueue] Cron job ${config.name} added successfully`);
    } catch (err) {
      console.error(`[CronQueue] Error adding cron job ${config.name}: `, err);
      throw err;
    }
  }

  /**
   * Remove a repeatable cron job
   */
  async removeCronJob(jobName: CronJobType, pattern: string): Promise<void> {
    try {
      console.log(`[CronQueue] Removing cron job: ${jobName} `);

      await this.queue.removeRepeatable(jobName, {
        pattern,
      });

      console.log(`✅[CronQueue] Cron job ${jobName} removed successfully`);
    } catch (err) {
      console.error(`[CronQueue] Error removing cron job ${jobName}: `, err);
      throw err;
    }
  }

  /**
   * Get all repeatable jobs
   */
  async getRepeatableJobs(): Promise<CronJobInfo[]> {
    try {
      const repeatableJobs = await this.queue.getRepeatableJobs();

      return repeatableJobs.map(job => ({
        id: job.key,
        name: job.name as CronJobType,
        pattern: job.pattern || '',
        next: job.next || 0,
      }));
    } catch (err) {
      console.error('[CronQueue] Error getting repeatable jobs:', err);
      throw err;
    }
  }

  /**
   * Manually trigger a cron job (useful for testing)
   */
  async triggerJob(jobType: CronJobType, data?: any): Promise<string> {
    if (this.isShuttingDown) {
      throw new Error('Queue is shutting down, cannot trigger jobs');
    }

    try {
      console.log(`[CronQueue] Manually triggering job: ${jobType} `);

      const job = await this.queue.add(
        jobType,
        {
          jobType,
          executedAt: new Date(),
          ...data,
        }
      );

      return String(job.id);
    } catch (err) {
      console.error(`[CronQueue] Error triggering job ${jobType}: `, err);
      throw err;
    }
  }

  /**
   * Get queue status
   */
  async getQueueStatus() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getCompletedCount(),
      this.queue.getFailedCount(),
      this.queue.getDelayedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
    };
  }

  /**
   * Get recent completed jobs
   */
  async getRecentJobs(limit: number = 10): Promise<Job[]> {
    return await this.queue.getCompleted(0, limit - 1);
  }

  /**
   * Get failed jobs
   */
  async getFailedJobs(limit: number = 10): Promise<Job[]> {
    return await this.queue.getFailed(0, limit - 1);
  }

  /**
   * Get the queue instance (for worker)
   */
  getQueue(): Queue<CronJobData> {
    return this.queue;
  }

  /**
   * Get queue name
   */
  getQueueName(): string {
    return this.queueName;
  }
}

// Singleton with lazy initialization
declare global {
  var __cronQueue: CronQueue | undefined;
}

let cronQueueSingleton: CronQueue | undefined;

// Only initialize on server
if (typeof window === 'undefined') {
  cronQueueSingleton = globalThis.__cronQueue ?? new CronQueue();
  if (!globalThis.__cronQueue) {
    globalThis.__cronQueue = cronQueueSingleton;
  }
}

export const cronQueue = cronQueueSingleton!;
export type { CronJobInfo };
