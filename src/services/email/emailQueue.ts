import { emailManager, EmailOptions } from "@/services/emailManager";
import { Queue, Worker, QueueEvents, Job, JobsOptions } from "bullmq";
import RedisClient from "@/lib/redis/client";

type EmailJobType = 'welcome' | 'receipt' | 'reminder' | 'bulk' | 'raw';

interface EmailJobData {
  type: EmailJobType;
  data: any;
}

interface QueueStatus {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  delayed: number;
}

class EmailQueue {
  private queue: Queue<EmailJobData>;
  private worker: Worker<EmailJobData>;
  private events: QueueEvents;
  private readonly maxRetries = 3;
  private readonly queueName = "email-queue";
  private isShuttingDown = false;

  constructor() {
    if (typeof window !== 'undefined') {
      throw new Error('[EmailQueue] No se puede inicializar en el cliente');
    }

    const connection = RedisClient.getConnectionOptions();

    // Inicializar Queue
    this.queue = new Queue<EmailJobData>(this.queueName, {
      connection,
      defaultJobOptions: {
        attempts: this.maxRetries,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: { count: 1000, age: 24 * 3600 }, // 24 horas
        removeOnFail: { count: 5000, age: 7 * 24 * 3600 }, // 7 días
      }
    });

    // Inicializar Events
    this.events = new QueueEvents(this.queueName, { connection });

    // Inicializar Worker
    this.worker = new Worker<EmailJobData>(
      this.queueName,
      async (job) => await this.processJob(job),
      {
        connection,
        concurrency: 5,
        removeOnComplete: { count: 1000 },
        removeOnFail: { count: 5000 },
      }
    );

    this.setupEventHandlers();
    this.setupGracefulShutdown();
  }

  private setupEventHandlers(): void {
    // Worker events
    this.worker.on("completed", (job: Job) => {
      console.log(`✅ [EmailQueue] Job ${job.id} procesado exitosamente`);
    });

    this.worker.on("failed", (job: Job | undefined, err: Error) => {
      console.error(`❌ [EmailQueue] Job ${job?.id} falló:`, {
        error: err.message,
        attempts: job?.attemptsMade,
        maxAttempts: job?.opts.attempts,
      });
    });

    this.worker.on("error", (err: Error) => {
      console.error(`❌ [EmailQueue] Error en el worker:`, err);
    });

    // Queue events
    this.events.on("waiting", ({ jobId }) => {
      console.log(`⏳ [EmailQueue] Job ${jobId} en espera`);
    });

    this.events.on("active", ({ jobId }) => {
      console.log(`⚙️ [EmailQueue] Job ${jobId} iniciado`);
    });

    this.events.on("progress", ({ jobId, data }) => {
      console.log(`📊 [EmailQueue] Job ${jobId} progreso:`, data);
    });
  }

  private setupGracefulShutdown(): void {
    const shutdown = async () => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;

      console.log('[EmailQueue] Iniciando apagado graceful...');

      try {
        await this.worker.close();
        await this.queue.close();
        await this.events.close();
        console.log('✅ [EmailQueue] Apagado completado');
        process.exit(0);
      } catch (err) {
        console.error('❌ [EmailQueue] Error durante apagado:', err);
        process.exit(1);
      }
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  }

  async addToQueue(type: EmailJobType, data: any, options?: Partial<JobsOptions>): Promise<string> {
    if (this.isShuttingDown) {
      throw new Error('Queue está cerrándose, no se aceptan nuevos jobs');
    }

    try {
      const job = await this.queue.add(
        "email",
        { type, data },
        options
      );
      return String(job.id);
    } catch (err) {
      console.error('[EmailQueue] Error al agregar job:', err);
      throw err;
    }
  }

  private async processJob(job: Job<EmailJobData>): Promise<void> {
    const { type, data } = job.data;

    console.log(`[EmailQueue] Procesando job ${job.id} de tipo ${type}`);

    try {
      switch (type) {
        case 'welcome': {
          const { email, name } = data;
          const res = await emailManager.sendWelcomeEmail(email, name);
          if (!res.success) throw new Error(res.error);
          break;
        }

        case 'receipt': {
          const { donorEmail, donorName, amount, type: donationType } = data;
          const res = await emailManager.sendDonationReceipt(
            donorEmail,
            donorName,
            amount,
            donationType
          );
          if (!res.success) throw new Error(res.error);
          break;
        }

        case 'reminder': {
          const { recipients, eventName, eventDate, eventDetails } = data;
          const res = await emailManager.sendEventReminder(
            recipients,
            eventName,
            new Date(eventDate),
            eventDetails
          );
          if (!res.success) throw new Error(res.error);
          break;
        }

        case 'bulk': {
          const { recipientsList, subject, htmlContent, textContent } = data;
          const res = await emailManager.sendBulkEmail(
            recipientsList,
            subject,
            htmlContent,
            textContent
          );

          if (res.failed > 0) {
            console.warn(
              `[EmailQueue] Envío bulk parcial - ` +
              `exitosos: ${res.successful}, fallidos: ${res.failed}`
            );
          }

          // No lanzar error si al menos algunos correos se enviaron
          if (res.successful === 0 && res.failed > 0) {
            throw new Error(`Todos los correos fallaron (${res.failed})`);
          }
          break;
        }

        case 'raw': {
          const options: EmailOptions = data.options;
          const res = await emailManager.sendEmail(options);
          if (!res.success) throw new Error(res.error);
          break;
        }

        default:
          throw new Error(`Tipo de job desconocido: ${type}`);
      }
    } catch (error) {
      console.error(`[EmailQueue] Error procesando job ${job.id}:`, error);
      throw error; // Re-lanzar para que BullMQ lo maneje
    }
  }

  async getQueueStatus(): Promise<QueueStatus> {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getCompletedCount(),
      this.queue.getFailedCount(),
      this.queue.getDelayedCount(),
    ]);

    return {
      pending: waiting,
      processing: active,
      completed,
      failed,
      delayed
    };
  }

  async getFailedJobs(limit: number = 10): Promise<Job[]> {
    return await this.queue.getFailed(0, limit - 1);
  }

  async retryFailedJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }
    await job.retry();
    console.log(`[EmailQueue] Job ${jobId} reintentando...`);
  }

  async clearCompleted(): Promise<void> {
    await this.queue.clean(0, 1000, 'completed');
    console.log('[EmailQueue] Jobs completados limpiados');
  }

  async clearFailed(): Promise<void> {
    await this.queue.clean(0, 0, 'failed');
    console.log('[EmailQueue] Jobs fallidos limpiados');
  }
}

// Singleton con lazy initialization
declare global {
  var __emailQueue: EmailQueue | undefined;
}

let emailQueueSingleton: EmailQueue | undefined;

// Solo inicializar en el servidor
if (typeof window === 'undefined') {
  emailQueueSingleton = globalThis.__emailQueue ?? new EmailQueue();
  if (!globalThis.__emailQueue) {
    globalThis.__emailQueue = emailQueueSingleton;
  }
}

export const emailQueue = emailQueueSingleton!;
export type { EmailJobType, EmailJobData, QueueStatus };