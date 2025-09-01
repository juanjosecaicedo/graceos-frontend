import { BaseService } from "@/lib/baseService"
import { AuditRepository } from "@/repositories/auditRepository"
import { NotificationsService } from "@/services/notificationsService"
import { ChurchConfigUtils } from "./churchConfigUtils"
import { db } from "@/drizzle/db"
import { memberAudits, auditCategories, auditSchedules, members, teams, users } from "@/drizzle/schema"
import { eq, and, gte, lte, sql, desc } from "drizzle-orm"

export interface CreateAuditData {
  memberId: number
  teamId: number
  leaderId: number
  categoryId: number
  quarter: number
  year: number
  score?: number
  comments?: string
  status?: 'pendiente' | 'completada' | 'vencida'
  dueDate: Date
}

export interface AuditStatistics {
  total: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
  averageScore?: number
}

class AuditServiceClass extends BaseService<typeof AuditRepository, any, any> {
  constructor() {
    super(AuditRepository)
  }

  /**
   * Crear evaluaciones automáticamente para el trimestre
   */
  async createQuarterlyAudits(quarter: number, year: number): Promise<void> {
    try {
      console.log(`🔄 Creando auditorías para Q${quarter} ${year}`)

      // 1. Verificar si ya existen auditorías para este período
      const existingAudits = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(memberAudits)
        .where(and(
          eq(memberAudits.quarter, quarter),
          eq(memberAudits.year, year)
        ))

      if (existingAudits[0].count > 0) {
        throw new Error(`Ya existen auditorías para Q${quarter} ${year}`)
      }

      // 2. Obtener todos los teams activos con sus miembros y líderes
      const teamsWithMembers = await db
        .select({
          teamId: teams.id,
          teamName: teams.name,
          leaderId: teams.leaderId,
          memberId: members.id,
          memberName: sql<string>`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
        })
        .from(teams)
        .innerJoin(members, eq(members.teamId, teams.id))
        .where(and(
          eq(members.status, 'activo')
        ))

      // 3. Obtener categorías activas
      const categories = await db
        .select()
        .from(auditCategories)
        .where(eq(auditCategories.isActive, true))

      if (categories.length === 0) {
        throw new Error('No hay categorías de evaluación activas')
      }

      // 4. Calcular fecha límite (30 días después del inicio del trimestre)
      const dueDate = this.calculateQuarterDueDate(quarter, year)

      // 5. Crear evaluaciones para cada combinación miembro-categoría
      const auditsToCreate: CreateAuditData[] = []

      for (const teamMember of teamsWithMembers) {
        for (const category of categories) {
          auditsToCreate.push({
            memberId: teamMember.memberId,
            teamId: teamMember.teamId,
            leaderId: teamMember.leaderId,
            categoryId: category.id,
            quarter,
            year,
            status: 'pendiente',
            dueDate
          })
        }
      }

      // 6. Insertar todas las evaluaciones
      if (auditsToCreate.length > 0) {
        await db.insert(memberAudits).values(auditsToCreate)
        console.log(`✅ Creadas ${auditsToCreate.length} evaluaciones`)
      }

      // 7. Crear registro de schedule
      await db.insert(auditSchedules).values({
        quarter,
        year,
        startDate: new Date(),
        dueDate,
        status: 'activa'
      })

    } catch (error) {
      console.error('❌ Error creando auditorías trimestrales:', error)
      throw error
    }
  }

  /**
   * Enviar notificaciones a líderes con evaluaciones pendientes
   */
  async sendLeaderNotifications(quarter: number, year: number): Promise<void> {
    try {
      // Obtener evaluaciones pendientes agrupadas por líder
      const pendingByLeader = await db
        .select({
          leaderId: memberAudits.leaderId,
          leaderEmail: users.email,
          leaderName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
          teamName: teams.name,
          pendingCount: sql<number>`COUNT(*)`,
          dueDate: memberAudits.dueDate
        })
        .from(memberAudits)
        .innerJoin(users, eq(users.id, memberAudits.leaderId))
        .innerJoin(teams, eq(teams.id, memberAudits.teamId))
        .where(and(
          eq(memberAudits.quarter, quarter),
          eq(memberAudits.year, year),
          eq(memberAudits.status, 'pendiente')
        ))
        .groupBy(memberAudits.leaderId, users.email, users.firstName, users.lastName, teams.name, memberAudits.dueDate)

      // Enviar notificación a cada líder
      for (const leader of pendingByLeader) {
        const dueDate = await ChurchConfigUtils.formatDate(new Date(leader.dueDate))

        await NotificationsService.store({
          title: `🔔 Evaluaciones Trimestrales Pendientes - Q${quarter} ${year}`,
          message: `Hola ${leader.leaderName}, tienes ${leader.pendingCount} evaluaciones pendientes de miembros del equipo "${leader.teamName}". Fecha límite: ${dueDate}. Por favor, completa las evaluaciones a tiempo.`,
          type: 'audit_reminder',
          priority: 'high',
          recipients: [leader.leaderEmail].toString(),
          sendNow: true
        })
      }

      console.log(`📧 Notificaciones enviadas a ${pendingByLeader.length} líderes`)
    } catch (error) {
      console.error('❌ Error enviando notificaciones:', error)
      throw error
    }
  }

  /**
   * Completar una evaluación
   */
  async completeAudit(auditId: number, data: { score: number, comments: string }): Promise<void> {
    const { score, comments } = data

    // Validar puntuación
    if (score < 1 || score > 5) {
      throw new Error('La puntuación debe ser entre 1 y 5')
    }

    // Mapear puntuación a etiqueta
    const scoreLabels = {
      1: 'Malo',
      2: 'Regular',
      3: 'Bueno',
      4: 'Muy bueno',
      5: 'Excelente'
    } as const

    await db
      .update(memberAudits)
      .set({
        score,
        scoreLabel: scoreLabels[score as keyof typeof scoreLabels],
        comments,
        status: 'completada',
        completedAt: new Date()
      })
      .where(eq(memberAudits.id, auditId))
  }

  /**
   * Obtener evaluaciones pendientes de un líder
   */
  async getPendingAuditsForLeader(leaderId: number, quarter?: number, year?: number) {
    const currentQuarter = quarter || Math.ceil((new Date().getMonth() + 1) / 3)
    const currentYear = year || new Date().getFullYear()

    return await db
      .select({
        id: memberAudits.id,
        memberName: sql<string>`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
        teamName: teams.name,
        categoryName: auditCategories.name,
        categoryDescription: auditCategories.description,
        dueDate: memberAudits.dueDate,
        quarter: memberAudits.quarter,
        year: memberAudits.year
      })
      .from(memberAudits)
      .innerJoin(members, eq(members.id, memberAudits.memberId))
      .innerJoin(teams, eq(teams.id, memberAudits.teamId))
      .innerJoin(auditCategories, eq(auditCategories.id, memberAudits.categoryId))
      .where(and(
        eq(memberAudits.leaderId, leaderId),
        eq(memberAudits.quarter, currentQuarter),
        eq(memberAudits.year, currentYear),
        eq(memberAudits.status, 'pendiente')
      ))
      .orderBy(memberAudits.dueDate, members.firstName)
  }

  /**
   * Obtener estadísticas de auditorías
   */
  async getAuditStatistics(quarter: number, year: number, teamId?: number): Promise<AuditStatistics> {
    const whereClause = teamId
      ? and(
        eq(memberAudits.quarter, quarter),
        eq(memberAudits.year, year),
        eq(memberAudits.teamId, teamId)
      )
      : and(
        eq(memberAudits.quarter, quarter),
        eq(memberAudits.year, year)
      )

    const [statsResult] = await db
      .select({
        total: sql<number>`COUNT(*)`,
        completed: sql<number>`SUM(CASE WHEN ${memberAudits.status} = 'completada' THEN 1 ELSE 0 END)`,
        pending: sql<number>`SUM(CASE WHEN ${memberAudits.status} = 'pendiente' THEN 1 ELSE 0 END)`,
        overdue: sql<number>`SUM(CASE WHEN ${memberAudits.status} = 'vencida' THEN 1 ELSE 0 END)`,
        averageScore: sql<number>`AVG(CASE WHEN ${memberAudits.score} IS NOT NULL THEN ${memberAudits.score} ELSE NULL END)`
      })
      .from(memberAudits)
      .where(whereClause)

    const completionRate = statsResult.total > 0
      ? Math.round((statsResult.completed / statsResult.total) * 100)
      : 0

    return {
      total: statsResult.total,
      completed: statsResult.completed,
      pending: statsResult.pending,
      overdue: statsResult.overdue,
      completionRate,
      averageScore: statsResult.averageScore ? Math.round(statsResult.averageScore * 10) / 10 : undefined
    }
  }

  /**
   * Obtener evaluaciones completadas con detalles
   */
  async getCompletedAudits(quarter: number, year: number, teamId?: number) {
    const whereClause = teamId
      ? and(
        eq(memberAudits.quarter, quarter),
        eq(memberAudits.year, year),
        eq(memberAudits.teamId, teamId),
        eq(memberAudits.status, 'completada')
      )
      : and(
        eq(memberAudits.quarter, quarter),
        eq(memberAudits.year, year),
        eq(memberAudits.status, 'completada')
      )

    return await db
      .select({
        id: memberAudits.id,
        memberName: sql<string>`CONCAT(${members.firstName}, ' ', ${members.lastName})`,
        teamName: teams.name,
        categoryName: auditCategories.name,
        score: memberAudits.score,
        scoreLabel: memberAudits.scoreLabel,
        comments: memberAudits.comments,
        completedAt: memberAudits.completedAt,
        leaderName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`
      })
      .from(memberAudits)
      .innerJoin(members, eq(members.id, memberAudits.memberId))
      .innerJoin(teams, eq(teams.id, memberAudits.teamId))
      .innerJoin(auditCategories, eq(auditCategories.id, memberAudits.categoryId))
      .innerJoin(users, eq(users.id, memberAudits.leaderId))
      .where(whereClause)
      .orderBy(desc(memberAudits.completedAt))
  }

  /**
   * Marcar evaluaciones vencidas
   */
  async markOverdueAudits(): Promise<number> {
    const now = new Date()

    const result = await db
      .update(memberAudits)
      .set({ status: 'vencida' })
      .where(and(
        eq(memberAudits.status, 'pendiente'),
        lte(memberAudits.dueDate, now)
      ))

    return result.length || 0
  }

  /**
   * Obtener categorías activas
   */
  async getActiveCategories() {
    return await db
      .select()
      .from(auditCategories)
      .where(eq(auditCategories.isActive, true))
      .orderBy(auditCategories.name)
  }

  /**
   * Crear nueva categoría de evaluación
   */
  async createCategory(data: { name: string, description?: string, isActive?: boolean }) {
    const [category] = await db
      .insert(auditCategories)
      .values({
        name: data.name,
        description: data.description,
        isActive: data.isActive ?? true
      })

    return category
  }

  /**
   * Calcular fecha límite del trimestre
   */
  private calculateQuarterDueDate(quarter: number, year: number): Date {
    // Dar 30 días después del último mes del trimestre
    const quarterEndMonth = quarter * 3 - 1 // 0-indexed
    const dueDate = new Date(year, quarterEndMonth + 1, 30) // Mes siguiente, día 30
    return dueDate
  }

  /**
   * Obtener schedule de un período específico
   */
  async getScheduleByPeriod(quarter: number, year: number) {
    const [schedule] = await db
      .select()
      .from(auditSchedules)
      .where(and(
        eq(auditSchedules.quarter, quarter),
        eq(auditSchedules.year, year)
      ))

    return schedule
  }

  /**
   * Crear schedule de auditorías
   */
  async createSchedule(data: {
    quarter: number
    year: number
    startDate: Date
    dueDate: Date
    status?: 'programada' | 'activa' | 'completada' | 'vencida'
  }) {
    const [schedule] = await db
      .insert(auditSchedules)
      .values({
        quarter: data.quarter,
        year: data.year,
        startDate: data.startDate,
        dueDate: data.dueDate,
        status: data.status || 'programada'
      })

    return schedule
  }
}

export const AuditService = new AuditServiceClass()