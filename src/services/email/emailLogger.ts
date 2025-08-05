import { configManager } from '@/services/configManager';

/**
 * Tipos adicionales para el sistema de email
 */
export interface EmailLog {
  id: string;
  timestamp: Date;
  type: 'welcome' | 'receipt' | 'reminder' | 'bulk' | 'announcement' | 'prayer' | 'event';
  status: 'sent' | 'failed' | 'queued' | 'retry';
  recipient: string;
  subject: string;
  messageId?: string;
  error?: string;
  retryCount: number;
  metadata?: Record<string, any>;
}

export interface EmailStats {
  total: number;
  sent: number;
  failed: number;
  queued: number;
  lastWeek: number;
  lastMonth: number;
  byType: Record<string, number>;
}

export interface EmailPreference {
  userId: string;
  email: string;
  allowWelcome: boolean;
  allowEvents: boolean;
  allowNewsletters: boolean;
  allowReminders: boolean;
  allowReceipts: boolean;
  allowAnnouncements: boolean;
  unsubscribed: boolean;
  unsubscribeToken: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Sistema de logging para emails
 */
export class EmailLogger {
  private static instance: EmailLogger;
  private logs: EmailLog[] = [];
  private maxLogs = 1000; // Mantener últimos 1000 logs en memoria

  private constructor() {}

  static getInstance(): EmailLogger {
    if (!EmailLogger.instance) {
      EmailLogger.instance = new EmailLogger();
    }
    return EmailLogger.instance;
  }

  /**
   * Registrar un evento de email
   */
  log(entry: Omit<EmailLog, 'id' | 'timestamp'>): void {
    const logEntry: EmailLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...entry
    };

    this.logs.unshift(logEntry);

    // Mantener límite de logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Log en consola para desarrollo
    const logLevel = entry.status === 'failed' ? 'error' : 'info';
    console[logLevel](`📧 Email ${entry.status}: ${entry.type} to ${entry.recipient}`, {
      subject: entry.subject,
      messageId: entry.messageId,
      error: entry.error
    });
  }

  /**
   * Obtener logs filtrados
   */
  getLogs(filters?: {
    type?: string;
    status?: string;
    recipient?: string;
    limit?: number;
    since?: Date;
  }): EmailLog[] {
    let filteredLogs = [...this.logs];

    if (filters) {
      if (filters.type) {
        filteredLogs = filteredLogs.filter(log => log.type === filters.type);
      }
      if (filters.status) {
        filteredLogs = filteredLogs.filter(log => log.status === filters.status);
      }
      if (filters.recipient) {
        filteredLogs = filteredLogs.filter(log =>
          log.recipient.toLowerCase().includes(filters.recipient!.toLowerCase())
        );
      }
      if (filters.since) {
        filteredLogs = filteredLogs.filter(log => log.timestamp >= filters.since!);
      }
      if (filters.limit) {
        filteredLogs = filteredLogs.slice(0, filters.limit);
      }
    }

    return filteredLogs;
  }

  /**
   * Obtener estadísticas de emails
   */
  getStats(): EmailStats {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats: EmailStats = {
      total: this.logs.length,
      sent: this.logs.filter(log => log.status === 'sent').length,
      failed: this.logs.filter(log => log.status === 'failed').length,
      queued: this.logs.filter(log => log.status === 'queued').length,
      lastWeek: this.logs.filter(log => log.timestamp >= oneWeekAgo).length,
      lastMonth: this.logs.filter(log => log.timestamp >= oneMonthAgo).length,
      byType: {}
    };

    // Contar por tipo
    this.logs.forEach(log => {
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
    });

    return stats;
  }

  /**
   * Limpiar logs antiguos
   */
  clearOldLogs(olderThan: Date): number {
    const initialCount = this.logs.length;
    this.logs = this.logs.filter(log => log.timestamp >= olderThan);
    const removedCount = initialCount - this.logs.length;

    console.log(`🧹 Limpiados ${removedCount} logs antiguos`);
    return removedCount;
  }

  /**
   * Exportar logs a JSON
   */
  exportLogs(filters?: any): string {
    const logsToExport = this.getLogs(filters);
    return JSON.stringify(logsToExport, null, 2);
  }
}
