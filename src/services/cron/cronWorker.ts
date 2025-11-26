import { Worker, Job } from "bullmq";
import RedisClient from "@/lib/redis/client";
import { CronJobData, CronJobType } from "./cronQueue";

// Job handlers registry
type CronJobHandler = (job: Job<CronJobData>) => Promise<void>;

class CronWorker {
  private worker: Worker<CronJobData>;
  private handlers: Map<CronJobType, CronJobHandler> = new Map();
  private readonly queueName = "cron-queue";
  private isShuttingDown = false;

  constructor() {
    if (typeof window !== 'undefined') {
      throw new Error('[CronWorker] Cannot initialize on client side');
    }

    const connection = RedisClient.getConnectionOptions();

    // Initialize Worker
    this.worker = new Worker<CronJobData>(
      this.queueName,
      async (job) => await this.processJob(job),
      {
        connection,
        concurrency: 3, // Process up to 3 cron jobs concurrently
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 500 },
      }
    );

    this.setupEventHandlers();
    this.setupGracefulShutdown();
  }

  private setupEventHandlers(): void {
    this.worker.on("completed", (job: Job) => {
      console.log(`✅ [CronWorker] Job ${job.name} (${job.id}) completed successfully`);
    });

    this.worker.on("failed", (job: Job | undefined, err: Error) => {
      console.error(`❌ [CronWorker] Job ${job?.name} (${job?.id}) failed:`, {
        error: err.message,
        attempts: job?.attemptsMade,
        maxAttempts: job?.opts.attempts,
      });
    });

    this.worker.on("error", (err: Error) => {
      console.error(`❌ [CronWorker] Worker error:`, err);
    });

    this.worker.on("active", (job: Job) => {
      console.log(`⚙️ [CronWorker] Job ${job.name} (${job.id}) started`);
    });
  }

  private setupGracefulShutdown(): void {
    const shutdown = async () => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;

      console.log('[CronWorker] Starting graceful shutdown...');

      try {
        await this.worker.close();
        console.log('✅ [CronWorker] Shutdown completed');
        process.exit(0);
      } catch (err) {
        console.error('❌ [CronWorker] Error during shutdown:', err);
        process.exit(1);
      }
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }

  /**
   * Register a handler for a specific cron job type
   */
  registerHandler(jobType: CronJobType, handler: CronJobHandler): void {
    console.log(`[CronWorker] Registering handler for job type: ${jobType}`);
    this.handlers.set(jobType, handler);
  }

  /**
   * Process a cron job
   */
  private async processJob(job: Job<CronJobData>): Promise<void> {
    const { jobType } = job.data;

    console.log(`[CronWorker] Processing job ${job.id} of type ${jobType}`);

    const handler = this.handlers.get(jobType);

    if (!handler) {
      throw new Error(`No handler registered for job type: ${jobType}`);
    }

    try {
      await handler(job);
      console.log(`[CronWorker] Job ${job.id} (${jobType}) processed successfully`);
    } catch (error) {
      console.error(`[CronWorker] Error processing job ${job.id} (${jobType}):`, error);
      throw error; // Re-throw for BullMQ to handle retries
    }
  }

  /**
   * Start the worker (for explicit start if needed)
   */
  async start(): Promise<void> {
    console.log('[CronWorker] Worker started and listening for jobs...');
  }

  /**
   * Get worker instance
   */
  getWorker(): Worker<CronJobData> {
    return this.worker;
  }
}

// Singleton
declare global {
  var __cronWorker: CronWorker | undefined;
}

let cronWorkerSingleton: CronWorker | undefined;

// Only initialize on server
if (typeof window === 'undefined') {
  cronWorkerSingleton = globalThis.__cronWorker ?? new CronWorker();
  if (!globalThis.__cronWorker) {
    globalThis.__cronWorker = cronWorkerSingleton;
  }
}

export const cronWorker = cronWorkerSingleton!;
export type { CronJobHandler };
