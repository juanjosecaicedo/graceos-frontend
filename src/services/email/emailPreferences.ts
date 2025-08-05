import {EmailLog, EmailPreference} from "@/services/email/emailLogger";

/**
 * Sistema de preferencias de email
 */
export class EmailPreferencesManager {
  private static instance: EmailPreferencesManager;
  private preferences: Map<string, EmailPreference> = new Map();

  private constructor() {}

  static getInstance(): EmailPreferencesManager {
    if (!EmailPreferencesManager.instance) {
      EmailPreferencesManager.instance = new EmailPreferencesManager();
    }
    return EmailPreferencesManager.instance;
  }

  /**
   * Crear token único para unsuscribirse
   */
  private generateUnsubscribeToken(): string {
    return `unsub_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
  }

  /**
   * Obtener o crear preferencias para un usuario
   */
  async getPreferences(userId: string, email: string): Promise<EmailPreference> {
    let preferences = this.preferences.get(userId);

    if (!preferences) {
      preferences = {
        userId,
        email,
        allowWelcome: true,
        allowEvents: true,
        allowNewsletters: true,
        allowReminders: true,
        allowReceipts: true,
        allowAnnouncements: true,
        unsubscribed: false,
        unsubscribeToken: this.generateUnsubscribeToken(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.preferences.set(userId, preferences);
    }

    return preferences;
  }

  /**
   * Actualizar preferencias
   */
  async updatePreferences(
    userId: string,
    updates: Partial<EmailPreference>
  ): Promise<EmailPreference> {
    const current = this.preferences.get(userId);
    if (!current) {
      throw new Error(`Preferencias no encontradas para usuario ${userId}`);
    }

    const updated: EmailPreference = {
      ...current,
      ...updates,
      updatedAt: new Date()
    };

    this.preferences.set(userId, updated);
    return updated;
  }

  /**
   * Verificar si se puede enviar un tipo de email
   */
  async canSendEmailType(
    userId: string,
    emailType: EmailLog['type']
  ): Promise<boolean> {
    const preferences = this.preferences.get(userId);
    if (!preferences || preferences.unsubscribed) {
      return false;
    }

    switch (emailType) {
      case 'welcome': return preferences.allowWelcome;
      case 'event': return preferences.allowEvents;
      case 'bulk': return preferences.allowNewsletters;
      case 'reminder': return preferences.allowReminders;
      case 'receipt': return preferences.allowReceipts;
      case 'announcement': return preferences.allowAnnouncements;
      case 'prayer': return preferences.allowAnnouncements; // Usar mismo flag que anuncios
      default: return true;
    }
  }

  /**
   * Desuscribir usuario usando token
   */
  async unsubscribeByToken(token: string): Promise<boolean> {
    for (const [userId, preferences] of this.preferences.entries()) {
      if (preferences.unsubscribeToken === token) {
        await this.updatePreferences(userId, { unsubscribed: true });
        return true;
      }
    }
    return false;
  }

  /**
   * Obtener URL de desuscripción
   */
  getUnsubscribeUrl(userId: string, baseUrl: string = 'https://mi-iglesia.com'): string {
    const preferences = this.preferences.get(userId);
    if (!preferences) {
      throw new Error(`Preferencias no encontradas para usuario ${userId}`);
    }

    return `${baseUrl}/unsubscribe?token=${preferences.unsubscribeToken}`;
  }

  /**
   * Obtener estadísticas de preferencias
   */
  getPreferencesStats(): {
    total: number;
    unsubscribed: number;
    byType: Record<string, number>;
  } {
    const total = this.preferences.size;
    let unsubscribed = 0;

    const byType = {
      allowWelcome: 0,
      allowEvents: 0,
      allowNewsletters: 0,
      allowReminders: 0,
      allowReceipts: 0,
      allowAnnouncements: 0
    };

    this.preferences.forEach(pref => {
      if (pref.unsubscribed) unsubscribed++;

      if (pref.allowWelcome) byType.allowWelcome++;
      if (pref.allowEvents) byType.allowEvents++;
      if (pref.allowNewsletters) byType.allowNewsletters++;
      if (pref.allowReminders) byType.allowReminders++;
      if (pref.allowReceipts) byType.allowReceipts++;
      if (pref.allowAnnouncements) byType.allowAnnouncements++;
    });

    return { total, unsubscribed, byType };
  }
}