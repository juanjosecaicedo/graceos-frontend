import { notifications, users, teams, members, memberTeams, roles, NewNotification } from "@/drizzle/schema"
import { eq, and, or, like, sql, count} from "drizzle-orm"
import { BaseService } from "@/lib/baseService"
import { NotificationsRepository } from "@/repositories/notificationsRepository"
import { db } from "@/drizzle/db";

class NotificationsServiceClass extends BaseService<typeof NotificationsRepository, NewNotification, any> {
  constructor() {
    super(NotificationsRepository)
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
    const [totalResult, sentResult, thisMonthResult] = await Promise.all([
      // Total de notificaciones
      db.select({ count: count() }).from(notifications),

      // Notificaciones enviadas (sendNow = true)
      db.select({ count: count() })
        .from(notifications)
        .where(eq(notifications.sendNow, true)),

      // Notificaciones de este mes
      db.select({ count: count() })
        .from(notifications)
        .where(sql`MONTH(${notifications.createdAt}) = MONTH(CURDATE()) AND YEAR(${notifications.createdAt}) = YEAR(CURDATE())`)
    ])

    return {
      total: totalResult[0]?.count || 0,
      sent: sentResult[0]?.count || 0,
      thisMonth: thisMonthResult[0]?.count || 0,
      readRate: 78, // Placeholder - implementar según tu lógica
      activeUsers: 198 // Placeholder - implementar según tu lógica
    }
  }

  /**
   * Obtiene todos los usuarios activos
   */
  async getAllActiveUsers() {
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
   * Obtiene usuarios con rol de líder
   * CORREGIDO: Usa relación directa users.roleId -> roles.id
   */
  async getLeaderUsers() {
    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(
        and(
          eq(users.status, "activo"),
          or(
            like(roles.name, "%líder%"),
            like(roles.name, "%pastor%"),
            like(roles.name, "%coordinador%")
          )
        )
      )
  }

  /**
   * Obtiene usuarios administradores
   * CORREGIDO: Usa relación directa users.roleId -> roles.id
   */
  async getAdminUsers() {
    return await db.select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(
        and(
          eq(users.status, "activo"),
          or(
            like(roles.name, "%admin%"),
            like(roles.name, "%administrador%")
          )
        )
      )
  }

  /**
   * Obtiene miembros de un equipo específico
   */
  async getTeamMembers(teamId: number) {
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
      .where(
        and(
          eq(memberTeams.teamId, teamId),
          eq(users.status, "activo"),
          eq(members.status, "activo")
        )
      )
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