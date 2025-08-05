import {ChurchConfigUtils} from "@/services/churchConfigUtils";

/**
 * Ejemplo 12: Utilidades para plantillas de email
 */
export class EmailTemplateUtils {

  /**
   * Plantilla base para emails de la iglesia
   */
  static createBaseTemplate(content: string, title?: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title || 'Email de la Iglesia'}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; background: #fff; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .footer { background: #374151; color: white; padding: 15px; text-align: center; font-size: 14px; }
          .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
          .highlight { background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .bible-verse { font-style: italic; color: #6b7280; text-align: center; margin: 20px 0; padding: 15px; border-left: 4px solid #2563eb; }
        </style>
      </head>
      <body>
        <div class="container">
          ${content}
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Crear header personalizado
   */
  static async createHeader(title: string, subtitle?: string): Promise<string> {
    const churchContact = await ChurchConfigUtils.getChurchContact();

    return `
      <div class="header">
        <h1>${churchContact.name}</h1>
        <h2>${title}</h2>
        ${subtitle ? `<p>${subtitle}</p>` : ''}
      </div>
    `;
  }

  /**
   * Crear footer personalizado
   */
  static async createFooter(): Promise<string> {
    const churchContact = await ChurchConfigUtils.getChurchContact();

    return `
      <div class="footer">
        <p><strong>${churchContact.name}</strong></p>
        ${churchContact.address ? `<p>📍 ${churchContact.address}</p>` : ''}
        ${churchContact.phone ? `<p>📞 ${churchContact.phone}</p>` : ''}
        ${churchContact.email ? `<p>✉️ ${churchContact.email}</p>` : ''}
        ${churchContact.website ? `<p>🌐 <a href="${churchContact.website}" style="color: #93c5fd;">${churchContact.website}</a></p>` : ''}
      </div>
    `;
  }

  /**
   * Plantilla para anuncios especiales
   */
  static async createAnnouncementTemplate(
    title: string,
    message: string,
    callToAction?: { text: string; url: string },
    bibleVerse?: { text: string; reference: string }
  ): Promise<string> {
    const header = await this.createHeader('📢 Anuncio Especial', title);
    const footer = await this.createFooter();

    const content = `
      ${header}
      <div class="content">
        <div class="highlight">
          <h3 style="color: #2563eb; margin-top: 0;">${title}</h3>
          <p>${message}</p>
          ${callToAction ? `<a href="${callToAction.url}" class="button">${callToAction.text}</a>` : ''}
        </div>
        
        ${bibleVerse ? `
          <div class="bible-verse">
            <p>"${bibleVerse.text}"</p>
            <small>- ${bibleVerse.reference}</small>
          </div>
        ` : ''}
      </div>
      ${footer}
    `;

    return this.createBaseTemplate(content, `Anuncio: ${title}`);
  }

  /**
   * Plantilla para eventos
   */
  static async createEventTemplate(
    eventName: string,
    eventDate: Date,
    eventTime: string,
    location: string,
    description: string,
    registrationUrl?: string
  ): Promise<string> {
    const header = await this.createHeader('📅 Próximo Evento', eventName);
    const footer = await this.createFooter();
    const formattedDate = await ChurchConfigUtils.formatDate(eventDate);

    const content = `
      ${header}
      <div class="content">
        <div class="highlight">
          <h3 style="color: #dc2626; margin-top: 0;">📅 ${eventName}</h3>
          <p><strong>📆 Fecha:</strong> ${formattedDate}</p>
          <p><strong>🕐 Hora:</strong> ${eventTime}</p>
          <p><strong>📍 Lugar:</strong> ${location}</p>
          <p>${description}</p>
          ${registrationUrl ? `<a href="${registrationUrl}" class="button">Registrarse Ahora</a>` : ''}
        </div>
        
        <p>¡No te pierdas este evento especial! Esperamos verte allí.</p>
      </div>
      ${footer}
    `;

    return this.createBaseTemplate(content, `Evento: ${eventName}`);
  }

  /**
   * Plantilla para peticiones de oración
   */
  static async createPrayerRequestTemplate(
    requests: Array<{ name: string; request: string; isAnonymous?: boolean }>
  ): Promise<string> {
    const header = await this.createHeader('🙏 Peticiones de Oración');
    const footer = await this.createFooter();

    const requestsList = requests.map(req => `
      <div style="margin-bottom: 15px; padding: 15px; border-left: 4px solid #059669; background: #f0fdf4;">
        <p><strong>${req.isAnonymous ? 'Petición anónima' : req.name}:</strong></p>
        <p>${req.request}</p>
      </div>
    `).join('');

    const content = `
      ${header}
      <div class="content">
        <p>Querida congregación, les compartimos las siguientes peticiones de oración:</p>
        
        ${requestsList}
        
        <div class="bible-verse">
          <p>"Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias."</p>
          <small>- Filipenses 4:6</small>
        </div>
        
        <p>Oremos unos por otros en estos tiempos.</p>
      </div>
      ${footer}
    `;

    return this.createBaseTemplate(content, 'Peticiones de Oración');
  }
}