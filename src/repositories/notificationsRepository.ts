import { notifications, type NewNotification } from "@/drizzle/schema"
import { BaseRepository } from "@/repositories/baseRepository"
import { eq, and, desc, sql } from "drizzle-orm"

class NotificationsRepositoryClass extends BaseRepository<
  typeof notifications,
  NewNotification,
  any
> {
  constructor() {
    super(notifications, notifications.id)
  }

  /**
   * Obtiene notificaciones con datos formateados
   */
  async findMany(criteria: any = {}) {
    let query = this.db.select({
      id: notifications.id,
      title: notifications.title,
      message: notifications.message,
      type: notifications.type,
      priority: notifications.priority,
      recipients: notifications.recipients,
      sendNow: notifications.sendNow,
      createdAt: sql`DATE_FORMAT(${notifications.createdAt}, '%d/%m/%Y %H:%I:%S')`.as("createdAt"),
      updatedAt: sql`DATE_FORMAT(${notifications.updatedAt}, '%d/%m/%Y %H:%I:%S')`.as("updatedAt"),
      // Campos calculados
      status: sql`CASE 
        WHEN ${notifications.sendNow} = 1 THEN 'Enviado'
        ELSE 'Borrador'
      END`.as("status"),
      date: sql`DATE_FORMAT(${notifications.createdAt}, '%Y-%m-%d')`.as("date"),
      time: sql`DATE_FORMAT(${notifications.createdAt}, '%H:%I')`.as("time"),
      read: sql`false`.as("read") // Placeholder - implementar lógica real de lectura
    })
      .from(this.table)

    // Aplicar filtros si existen
    if (criteria.where) {
      query = query.where(criteria.where) as any
    }

    // Aplicar ordenamiento
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy.map((order: any) =>
        // @ts-ignore
        order.direction === 'desc' ? desc(this.table[order.column]) : this.table[order.column]
      )) as any
    } else {
      // Orden por defecto: más recientes primero
      query = query.orderBy(desc(notifications.createdAt)) as any
    }

    // Aplicar límite y offset si existen
    if (criteria.limit) {
      query = query.limit(criteria.limit) as any
    }
    if (criteria.offset) {
      query = query.offset(criteria.offset) as any
    }

    return await query
  }

  /**
   * Busca notificación por ID con formato
   */
  async findByIdFormatted(id: number) {
    const result = await this.db.select({
      id: notifications.id,
      title: notifications.title,
      message: notifications.message,
      type: notifications.type,
      priority: notifications.priority,
      recipients: notifications.recipients,
      sendNow: notifications.sendNow,
      createdAt: sql`DATE_FORMAT(${notifications.createdAt}, '%d/%m/%Y %H:%I:%S')`.as("createdAt"),
      updatedAt: sql`DATE_FORMAT(${notifications.updatedAt}, '%d/%m/%Y %H:%I:%S')`.as("updatedAt"),
      status: sql`CASE 
        WHEN ${notifications.sendNow} = 1 THEN 'Enviado'
        ELSE 'Borrador'
      END`.as("status"),
      date: sql`DATE_FORMAT(${notifications.createdAt}, '%Y-%m-%d')`.as("date"),
      time: sql`DATE_FORMAT(${notifications.createdAt}, '%H:%I')`.as("time")
    })
      .from(this.table)
      .where(eq(notifications.id, id))
      .limit(1)

    return result[0] || null
  }

  /**
   * Obtiene notificaciones recientes para dashboard
   */
  async getRecentNotifications(limit: number = 5) {
    return await this.db.select({
      id: notifications.id,
      title: notifications.title,
      message: notifications.message,
      type: notifications.type,
      priority: notifications.priority,
      recipients: notifications.recipients,
      createdAt: sql`DATE_FORMAT(${notifications.createdAt}, '%d/%m/%Y %H:%I')`.as("createdAt"),
      status: sql`CASE 
        WHEN ${notifications.sendNow} = 1 THEN 'Enviado'
        ELSE 'Borrador'
      END`.as("status")
    })
      .from(this.table)
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
  }

  /**
   * Obtiene estadísticas básicas de notificaciones
   */
  async getBasicStats() {
    const stats = await this.db.select({
      total: sql<number>`COUNT(*)`.as('total'),
      sent: sql<number>`SUM(CASE WHEN ${notifications.sendNow} = 1 THEN 1 ELSE 0 END)`.as('sent'),
      drafts: sql<number>`SUM(CASE WHEN ${notifications.sendNow} = 0 THEN 1 ELSE 0 END)`.as('drafts'),
      thisMonth: sql<number>`SUM(CASE 
        WHEN MONTH(${notifications.createdAt}) = MONTH(CURDATE()) 
        AND YEAR(${notifications.createdAt}) = YEAR(CURDATE()) 
        THEN 1 ELSE 0 
      END)`.as('thisMonth')
    })
      .from(this.table)

    return stats[0] || { total: 0, sent: 0, drafts: 0, thisMonth: 0 }
  }

  /**
   * Obtiene notificaciones por tipo
   */
  async getNotificationsByType() {
    return await this.db.select({
      type: notifications.type,
      count: sql<number>`COUNT(*)`.as('count')
    })
      .from(this.table)
      .groupBy(notifications.type)
      .orderBy(sql`COUNT(*) DESC`)
  }

  /**
   * Obtiene notificaciones por prioridad
   */
  async getNotificationsByPriority() {
    return await this.db.select({
      priority: notifications.priority,
      count: sql<number>`COUNT(*)`.as('count')
    })
      .from(this.table)
      .groupBy(notifications.priority)
      .orderBy(sql`
      CASE ${notifications.priority}
        WHEN 'urgente' THEN 1
        WHEN 'alta' THEN 2  
        WHEN 'normal' THEN 3
        WHEN 'baja' THEN 4
      END
    `)
  }

  /**
   * Marca notificación como leída (si tienes lógica de lectura)
   */
  async markAsRead(notificationId: number, userId: number) {
    // Aquí implementarías la lógica si tienes una tabla de lectura de notificaciones
    // Por ejemplo: notification_reads con notificationId, userId, readAt
    console.log(`Marcando notificación ${notificationId} como leída por usuario ${userId}`)
    return true
  }

  /**
   * Obtiene notificaciones no leídas por usuario
   */
  async getUnreadByUser(userId: number) {
    // Implementar si tienes lógica de notificaciones no leídas
    return await this.findMany({
      where: and(
        eq(notifications.sendNow, true),
        // Aquí agregarías condición para no leídas
      ),
      limit: 10,
      orderBy: [{ column: 'createdAt', direction: 'desc' }]
    })
  }
}

export const NotificationsRepository = new NotificationsRepositoryClass()