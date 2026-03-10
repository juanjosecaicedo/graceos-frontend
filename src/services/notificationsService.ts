import { notifications, users, teams, members, memberTeams, roles, NewNotification, notificationReads, userChurches } from "@/drizzle/schema"
import { eq, and, or, like, sql, count, inArray } from "drizzle-orm"
import { BaseService } from "@/services/baseService"
import { NotificationsRepository } from "@/repositories/notificationsRepository"
import { db } from "@/drizzle/db";

class NotificationsServiceClass extends BaseService<typeof NotificationsRepository, NewNotification, any> {
  constructor() {
    super(NotificationsRepository)
  }

  /**
   * Lista con paginación e incluye estado "read" por usuario
   */
  async indexWithUser(
    page: number,
    perPage: number,
    criteria: any = {},
    userId?: number
  ) {
    const base = await super.index(page, perPage, criteria)

    if (!userId || !base?.data?.length) return base

    const ids = base.data.map((n: any) => n.id)
    const readRows = await db
      .select({ notificationId: notificationReads.notificationId })
      .from(notificationReads)
      .where(and(eq(notificationReads.userId, userId), inArray(notificationReads.notificationId, ids)))

    const readSet = new Set(readRows.map((r) => r.notificationId))
    const dataWithRead = base.data.map((n: any) => ({ ...n, read: readSet.has(n.id) }))

    return { ...base, data: dataWithRead }
  }

  /** Marca una notificación como leída para un usuario */
  async markAsRead(userId: number, notificationId: number) {
    await db
      .insert(notificationReads)
      .values({ notificationId, userId, readAt: new Date(), createdAt: new Date(), updatedAt: new Date() } as any)
      .onDuplicateKeyUpdate({ set: { readAt: new Date(), updatedAt: new Date() } })
    return { ok: true }
  }

  /** Marca todas las notificaciones como leídas para un usuario */
  async markAllAsRead(userId: number) {
    // Obtener todas las notificaciones enviadas (o todas)
    const rows = await db.select({ id: notifications.id }).from(notifications)

    if (!rows.length) return { ok: true, count: 0 }

    // Insert ignore (upsert) por cada notificación
    for (const row of rows) {
      await db
        .insert(notificationReads)
        .values({ notificationId: row.id, userId, readAt: new Date(), createdAt: new Date(), updatedAt: new Date() } as any)
        .onDuplicateKeyUpdate({ set: { readAt: new Date(), updatedAt: new Date() } })
    }

    return { ok: true, count: rows.length }
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: notifications.title, type: 'search' as const },
      type: { field: notifications.type, type: 'exact' as const },
      priority: { field: notifications.priority, type: 'exact' as const },
      recipients: { field: notifications.recipients, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      title: notifications.title,
      type: notifications.type,
      priority: notifications.priority,
      createdAt: notifications.createdAt,
      updatedAt: notifications.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: notifications.createdAt, direction: 'desc' as const };
  }

  /**
   * Obtiene una notificación específica por ID (como objeto único)
   */
  async getById(id: number) {
    return await (this.repository as any).findByIdAsObject(id)
  }

  /**
   * Construye la cláusula WHERE para filtros
   */
  buildWhereClause({ search, type, status }: { search?: string, type?: string, status?: string }) {
    const conditions = []

    if (search) {
      conditions.push(
        or(
          like(notifications.title, `%${search}%`),
          like(notifications.message, `%${search}%`)
        )
      )
    }

    if (type && type !== "all") {
      conditions.push(eq(notifications.type, type))
    }

    if (status && status !== "all") {
      // Nota: Aquí puedes agregar lógica para filtrar por estado
      // si tienes un campo de estado en tu schema
    }

    return conditions.length > 0 ? and(...conditions) : undefined
  }

  /**
   * Obtiene estadísticas de notificaciones
   */
  async getStats(userId?: number) {
    const [totalResult, sentResult, thisMonthResult, totalUsers] = await Promise.all([
      // Total de notificaciones
      db.select({ count: count() }).from(notifications),

      // Notificaciones enviadas (sendNow = true)
      db.select({ count: count() })
        .from(notifications)
        .where(eq(notifications.sendNow, true)),

      // Notificaciones de este mes
      db.select({ count: count() })
        .from(notifications)
        .where(sql`MONTH(${notifications.createdAt}) = MONTH(CURDATE()) AND YEAR(${notifications.createdAt}) = YEAR(CURDATE())`),

      db.select({ count: count() })
        .from(users)
        .where(eq(users.status, "activo")),
    ])

    // Calcular promedio de notificaciones leidas por usuario
    const averageReadsResult = await db.select({
      averageReads: sql<number>`AVG(read_count)`.as('averageReads')
    }).from(
      db.select({
        userId: notificationReads.userId,
        readCount: sql<number>`COUNT(*)`.as('read_count')
      })
        .from(notificationReads)
        .innerJoin(users, eq(notificationReads.userId, users.id))
        .where(eq(users.status, "activo"))
        .groupBy(notificationReads.userId)
        .as('user_reads')
    )

    const readRate = Math.round(averageReadsResult[0]?.averageReads || 0)

    return {
      total: totalResult[0]?.count || 0,
      sent: sentResult[0]?.count || 0,
      thisMonth: thisMonthResult[0]?.count || 0,
      readRate: readRate, // Placeholder - implementar según tu lógica
      activeUsers: totalUsers[0]?.count || 0
    }
  }

  async getReadingStats() {
    const [
      totalReads,
      totalActiveUsers,
      userReadStats,
      mostReadNotifications
    ] = await Promise.all([
      // Total de lecturas
      db.select({ count: count() }).from(notificationReads),

      // Total de usuarios activos
      db.select({ count: count() })
        .from(users)
        .where(eq(users.status, "activo")),

      // Estadísticas por usuario
      db.select({
        userId: notificationReads.userId,
        userEmail: users.email,
        userName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as('userName'),
        readCount: sql<number>`COUNT(*)`.as('readCount')
      })
        .from(notificationReads)
        .innerJoin(users, eq(notificationReads.userId, users.id))
        .where(eq(users.status, "activo"))
        .groupBy(notificationReads.userId, users.email, users.firstName, users.lastName)
        .orderBy(sql`readCount DESC`)
        .limit(10),

      // Notificaciones más leídas
      db.select({
        notificationId: notificationReads.notificationId,
        title: notifications.title,
        readCount: sql<number>`COUNT(*)`.as('readCount')
      })
        .from(notificationReads)
        .innerJoin(notifications, eq(notificationReads.notificationId, notifications.id))
        .groupBy(notificationReads.notificationId, notifications.title)
        .orderBy(sql`readCount DESC`)
        .limit(5)
    ])

    const totalReadsCount = totalReads[0]?.count || 0
    const activeUsersCount = totalActiveUsers[0]?.count || 0
    const averageReadsPerUser = activeUsersCount > 0 ? Math.round(totalReadsCount / activeUsersCount) : 0

    return {
      totalReads: totalReadsCount,
      activeUsers: activeUsersCount,
      averageReadsPerUser,
      topReaders: userReadStats,
      mostReadNotifications
    }
  }


  /**
   * Obtiene todos los usuarios activos (con filtro opcional de iglesias)
   */
  async getAllActiveUsers(churchIds?: number[]) {
    const conditions = [eq(users.status, "activo")];
    
    if (churchIds && churchIds.length > 0) {
      // Necesitamos unir con userChurches si queremos filtrar con precisión
      // O si el usuario tiene churchIds en su tabla (depende del schema)
      // En este proyecto, los usuarios tienen acceso vía userChurches
      return await db.selectDistinct({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName
      })
      .from(users)
      .innerJoin(userChurches, eq(users.id, userChurches.userId))
      .where(and(
        eq(users.status, "activo"),
        inArray(userChurches.churchId, churchIds)
      ))
    }

    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    })
      .from(users)
      .where(eq(users.status, "activo"))
  }

  /**
   * Obtiene usuarios con rol de líder (con filtro opcional de iglesias)
   */
  async getLeaderUsers(churchIds?: number[]) {
    const conditions = [
      eq(users.status, "activo"),
      or(
        like(roles.name, "%líder%"),
        like(roles.name, "%pastor%"),
        like(roles.name, "%coordinador%")
      )
    ];

    if (churchIds && churchIds.length > 0) {
      return await db.selectDistinct({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .innerJoin(userChurches, eq(users.id, userChurches.userId))
      .where(and(...conditions, inArray(userChurches.churchId, churchIds)))
    }

    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(and(...conditions))
  }

  /**
   * Obtiene usuarios administradores (con filtro opcional de iglesias)
   */
  async getAdminUsers(churchIds?: number[]) {
    const conditions = [
      eq(users.status, "activo"),
      or(
        like(roles.name, "%admin%"),
        like(roles.name, "%administrador%")
      )
    ];

    if (churchIds && churchIds.length > 0) {
      return await db.selectDistinct({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .innerJoin(userChurches, eq(users.id, userChurches.userId))
      .where(and(...conditions, inArray(userChurches.churchId, churchIds)))
    }

    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(and(...conditions))
  }

  /**
   * Obtiene miembros de un equipo específico
   */
  async getTeamMembers(teamId: number, churchIds?: number[]) {
    const conditions = [
      eq(memberTeams.teamId, teamId),
      eq(users.status, "activo"),
      eq(members.status, "activo")
    ];

    if (churchIds && churchIds.length > 0) {
      conditions.push(inArray(members.churchId, churchIds));
    }

    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      memberId: members.id
    })
      .from(memberTeams)
      .innerJoin(members, eq(memberTeams.memberId, members.id))
      .innerJoin(users, eq(members.email, users.email))
      .where(and(...conditions))
  }

  /**
   * Obtiene todos los equipos disponibles para el selector
   */
  async getAvailableTeams() {
    return await db.select({
      id: teams.id,
      name: teams.name,
      color: teams.color,
      memberCount: sql<number>`(
                                   SELECT COUNT(*) FROM ${memberTeams}
                                   WHERE ${memberTeams.teamId} = ${teams.id}
                               )`.as('memberCount')
    })
      .from(teams)
      .orderBy(teams.name)
  }

  /**
   * Envía notificación a destinatarios específicos
   * Esta función simula el envío - aquí integrarías con tu sistema real
   */
  async sendToRecipients(
    notificationId: number,
    recipients: any[],
    content: {
      title: string
      message: string
      type: string
      priority: string
    }
  ) {
    console.log(`📤 Enviando notificación ${notificationId} a ${recipients.length} destinatarios`)

    // Aquí implementarías la lógica real de envío:
    // - Email usando Nodemailer, SendGrid, etc.
    // - Push notifications usando Firebase, OneSignal, etc.
    // - SMS usando Twilio, etc.
    // - Notificaciones in-app usando WebSockets

    for (const recipient of recipients) {
      try {
        // Simular envío de email
        console.log(`📧 Enviando a: ${recipient.email}`)

        // Ejemplo de lógica de envío:
        await this.sendEmail(recipient, content)

        // También podrías guardar un registro del envío
        await this.logNotificationSent(notificationId, recipient.id, 'email', 'success')

      } catch (error) {
        console.error(`❌ Error enviando a ${recipient.email}:`, error)
        await this.logNotificationSent(notificationId, recipient.id, 'email', 'failed')
      }
    }

    // Actualizar estado de la notificación
    await this.repository.update(notificationId, {
      status: 'sent',
      sentAt: new Date(),
      recipientCount: recipients.length
    })
  }

  /**
   * Simula envío de email (reemplazar con implementación real)
   */
  private async sendEmail(recipient: any, content: any) {
    // Aquí implementarías el envío real con tu proveedor de email
    // Por ejemplo con Nodemailer:
    /*
    const transporter = nodemailer.createTransporter({...})
    await transporter.sendMail({
      to: recipient.email,
      subject: content.title,
      html: this.generateEmailTemplate(content, recipient)
    })
    */

    // Por ahora solo simulamos con un delay
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  /**
   * Registra el envío de notificación (opcional)
   */
  private async logNotificationSent(
    notificationId: number,
    userId: number,
    channel: string,
    status: string
  ) {
    // Aquí podrías crear una tabla de logs de notificaciones
    // para tracking y analytics
    console.log(`📊 Log: Notification ${notificationId} to user ${userId} via ${channel}: ${status}`)
  }

  /**
   * Obtiene opciones de destinatarios para el formulario
   */
  async getRecipientOptions() {
    const teams = await this.getAvailableTeams()

    return {
      general: [
        { value: "todos", label: "Todos los usuarios", count: null },
        { value: "lideres", label: "Líderes", count: null },
        { value: "administradores", label: "Administradores", count: null }
      ],
      teams: teams.map(team => ({
        value: `team_${team.id}`,
        label: team.name,
        count: team.memberCount,
        color: team.color
      }))
    }
  }
}

export const NotificationsService = new NotificationsServiceClass()