import { emailManager, EmailOptions } from "@/services/emailManager";
import { Queue, Worker, QueueEvents, JobsOptions } from "bullmq";

const connectionFromEnv = () => {
  // Prefer explicit host/port when provided (best for local dev outside Docker)
  const hostEnv = process.env.REDIS_HOST;
  const portEnv = process.env.REDIS_PORT;
  if (hostEnv || portEnv) {
    const useDocker = process.env.USE_DOCKER_NETWORK === "true";
    let host = hostEnv || "127.0.0.1";
    if (host === "redis" && !useDocker) {
      host = "127.0.0.1";
    }
    const port = Number(portEnv || 6379);
    return { host, port } as any;
  }

  // Otherwise use URL. If hostname is "redis" and not explicitly using Docker network, coerce to localhost.
  const url = process.env.REDIS_URL;
  if (url) {
    try {
      const u = new URL(url);
      const useDocker = process.env.USE_DOCKER_NETWORK === "true";
      // derive options from URL rather than passing { url } (ioredis expects string or RedisOptions)
      let host = u.hostname || "127.0.0.1";
      if (host === "redis" && !useDocker) {
        host = "127.0.0.1";
      }
      const port = Number(u.port || 6379);
      const password = u.password || undefined;
      const username = u.username || undefined;
      const isTls = u.protocol === "rediss:";
      const tls = isTls ? {} : undefined;
      return { host, port, password, username, tls } as any;
    } catch {
      // If URL parsing fails, fallback to localhost
      return { host: "127.0.0.1", port: 6379 } as any;
    }
  }

  // Final default
  return { host: "127.0.0.1", port: 6379 } as any;
};

type EmailJobType = 'welcome' | 'receipt' | 'reminder' | 'bulk' | 'raw';

interface EmailJobData {
  type: EmailJobType;
  data: any;
}

class EmailQueue {
  private queue: Queue<EmailJobData>;
  private worker: Worker<EmailJobData>;
  private events: QueueEvents;
  private maxRetries = 3;

  constructor() {
    const conn = connectionFromEnv();
    // One-time debug log to help diagnose connection target (without credentials)
    try {
      const printable = (c: any) =>
        c?.url
          ? (() => { try { const u = new URL(c.url); if (u.password) u.password = '***'; return `${u.protocol}//${u.hostname}:${u.port || '6379'}`; } catch { return '[invalid url]'; } })()
          : `${c.host || 'localhost'}:${c.port || 6379}`;
      // Avoid noisy logs in production unless explicitly enabled
      if (process.env.REDIS_DEBUG === 'true') {
        console.info(`[email-queue] Redis connection -> ${printable(conn)}`);
      }
    } catch {}

    this.queue = new Queue<EmailJobData>("email-queue", { connection: conn as any });
    this.events = new QueueEvents("email-queue", { connection: conn as any });

    // Worker que procesa los correos
    this.worker = new Worker<EmailJobData>(
      "email-queue",
      async job => {
        await this.processJob(job.data);
      },
      { connection: conn as any, concurrency: 5 }
    );

    this.worker.on("completed", (job) => {
      console.log(`✅ Email job ${job.id} procesado exitosamente`);
    });
    this.worker.on("failed", (job, err) => {
      console.error(`❌ Error procesando job ${job?.id}:`, err?.message || err);
    });
  }

  async addToQueue(type: EmailJobType, data: any): Promise<string> {
    const opts: JobsOptions = {
      attempts: this.maxRetries,
      backoff: { type: "exponential", delay: 2000 },
      removeOnComplete: 1000,
      removeOnFail: 1000
    };
    const job = await this.queue.add("email", { type, data }, opts);
    return String(job.id);
  }

  private async processJob(job: EmailJobData): Promise<void> {
    switch (job.type) {
      case 'welcome': {
        const { email, name } = job.data;
        const res = await emailManager.sendWelcomeEmail(email, name);
        if (!res.success) throw new Error(res.error);
        break;
      }
      case 'receipt': {
        const { donorEmail, donorName, amount, type } = job.data;
        const res = await emailManager.sendDonationReceipt(donorEmail, donorName, amount, type);
        if (!res.success) throw new Error(res.error);
        break;
      }
      case 'reminder': {
        const { recipients, eventName, eventDate, eventDetails } = job.data;
        const res = await emailManager.sendEventReminder(recipients, eventName, new Date(eventDate), eventDetails);
        if (!res.success) throw new Error(res.error);
        break;
      }
      case 'bulk': {
        const { recipientsList, subject, htmlContent, textContent } = job.data;
        const res = await emailManager.sendBulkEmail(recipientsList, subject, htmlContent, textContent);
        if (res.failed > 0) {
          console.warn(`Bulk parcial: ${res.successful} ok, ${res.failed} fallidos`);
        }
        break;
      }
      case 'raw': {
        const options: EmailOptions = job.data.options;
        const res = await emailManager.sendEmail(options);
        if (!res.success) throw new Error(res.error);
        break;
      }
      default:
        throw new Error(`Tipo de job desconocido: ${(job as any).type}`);
    }
  }

  async getQueueStatus() {
    const [waiting, active, failed, delayed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getFailedCount(),
      this.queue.getDelayedCount(),
    ]);
    return { pending: waiting, processing: active, failed, delayed };
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __emailQueue: EmailQueue | undefined;
}

const emailQueueSingleton = globalThis.__emailQueue ?? new EmailQueue();
if (!globalThis.__emailQueue) {
  globalThis.__emailQueue = emailQueueSingleton;
}

export const emailQueue = emailQueueSingleton;