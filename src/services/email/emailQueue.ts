import {emailManager} from "@/services/emailManager";

class EmailQueue {
  private queue: Array<{
    id: string;
    type: 'welcome' | 'receipt' | 'reminder' | 'bulk';
    data: any;
    timestamp: Date;
    retries: number;
  }> = [];

  private processing = false;
  private maxRetries = 3;

  async addToQueue(type: string, data: any): Promise<string> {
    const id = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    this.queue.push({
      id,
      type: type as any,
      data,
      timestamp: new Date(),
      retries: 0
    });

    // Procesar la cola si no se está procesando
    if (!this.processing) {
      this.processQueue();
    }

    return id;
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift()!;

      try {
        await this.processJob(job);
        console.log(`✅ Email job ${job.id} procesado exitosamente`);
      } catch (error) {
        console.error(`❌ Error procesando job ${job.id}:`, error);

        // Reintentar si no se alcanzó el máximo
        if (job.retries < this.maxRetries) {
          job.retries++;
          this.queue.push(job);
          console.log(`🔄 Reintentando job ${job.id} (intento ${job.retries}/${this.maxRetries})`);
        } else {
          console.error(`💀 Job ${job.id} falló después de ${this.maxRetries} intentos`);
        }
      }

      // Pausa pequeña entre jobs para no sobrecargar
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    this.processing = false;
  }

  private async processJob(job: any): Promise<void> {
    switch (job.type) {
      case 'welcome':
        const { email, name } = job.data;
        const welcomeResult = await emailManager.sendWelcomeEmail(email, name);
        if (!welcomeResult.success) {
          throw new Error(welcomeResult.error);
        }
        break;

      case 'receipt':
        const { donorEmail, donorName, amount, type } = job.data;
        const receiptResult = await emailManager.sendDonationReceipt(
          donorEmail, donorName, amount, type
        );
        if (!receiptResult.success) {
          throw new Error(receiptResult.error);
        }
        break;

      case 'reminder':
        const { recipients, eventName, eventDate, eventDetails } = job.data;
        const reminderResult = await emailManager.sendEventReminder(
          recipients, eventName, eventDate, eventDetails
        );
        if (!reminderResult.success) {
          throw new Error(reminderResult.error);
        }
        break;

      case 'bulk':
        const { recipientsList, subject, htmlContent, textContent } = job.data;
        const bulkResult = await emailManager.sendBulkEmail(
          recipientsList, subject, htmlContent, textContent
        );
        if (bulkResult.failed > 0) {
          console.warn(`Bulk email parcialmente exitoso: ${bulkResult.successful} enviados, ${bulkResult.failed} fallidos`);
        }
        break;

      default:
        throw new Error(`Tipo de job desconocido: ${job.type}`);
    }
  }

  getQueueStatus() {
    return {
      pending: this.queue.length,
      processing: this.processing,
      totalProcessed: 0 // Podrías llevar un contador si lo necesitas
    };
  }
}

// Instancia singleton de la cola
export const emailQueue = new EmailQueue();