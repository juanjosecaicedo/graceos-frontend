#!/usr/bin/env node
// scripts/audit-weekly-reminders.ts
/**
 * Script para enviar recordatorios semanales a líderes con auditorías pendientes
 * Se ejecuta cada lunes via cron job
 */

import { config } from 'dotenv'
import { resolve } from 'path'

// Cargar variables de entorno
config({ path: resolve(__dirname, '../.env') })

import { db } from '../src/drizzle/db'
import { AuditService } from '../src/services/auditService'
import { memberAudits, users, teams, auditCategories } from '../src/drizzle/schema'
import { eq, and, sql, lte } from 'drizzle-orm'
import { NotificationsService } from '../src/services/notificationsService'

async function main() {
  const startTime = new Date()
  console.log(`🔔 [${startTime.toISOString()}] Iniciando envío de recordatorios semanales`)

  try {
    // Calcular trimestre y año actual
    const now = new Date()
    const quarter = Math.ceil((now.getMonth() + 1) / 3)
    const year = now.getFullYear()

    console.log(`📅 Procesando recordatorios para Q${quarter} ${year}`)

    // Verificar si existe el schedule del trimestre
    const currentSchedule = await AuditService.getScheduleByPeriod(quarter, year)
    if (!currentSchedule) {
      console.log(`⚠️  No existe schedule para Q${quarter} ${year}. Posiblemente no se han creado auditorías aún.`)
      process.exit(0)
    }

    // Obtener auditorías pendientes que vencen en los próximos 7 días
    const upcomingDue = new Date()
    upcomingDue.setDate(upcomingDue.getDate() + 7)

    const pendingAuditsNearDue = await db
      .select({
        leaderId: memberAudits.leaderId,
        leaderEmail: users.email,
        leaderName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        teamName: teams.name,
        pendingCount: sql<number>`COUNT(*)`,
        dueDate: memberAudits.dueDate,
        urgentCount: sql<number>`SUM(CASE WHEN ${memberAudits.dueDate} <= DATE_ADD(NOW(), INTERVAL 3 DAY) THEN 1 ELSE 0 END)`,
        overdueCount: sql<number>`SUM(CASE WHEN ${memberAudits.dueDate} < NOW() THEN 1 ELSE 0 END)`
      })
      .from(memberAudits)
      .innerJoin(users, eq(users.id, memberAudits.leaderId))
      .innerJoin(teams, eq(teams.id, memberAudits.teamId))
      .where(and(
        eq(memberAudits.quarter, quarter),
        eq(memberAudits.year, year),
        eq(memberAudits.status, 'pendiente'),
        lte(memberAudits.dueDate, upcomingDue)
      ))
      .groupBy(
        memberAudits.leaderId,
        users.email,
        users.firstName,
        users.lastName,
        teams.name,
        memberAudits.dueDate
      )
      .having(sql`COUNT(*) > 0`)
      .orderBy(sql`SUM(CASE WHEN ${memberAudits.dueDate} < NOW() THEN 1 ELSE 0 END) DESC`)

    console.log(`📊 Líderes con auditorías próximas a vencer: ${pendingAuditsNearDue.length}`)

    if (pendingAuditsNearDue.length === 0) {
      console.log('✨ No hay auditorías próximas a vencer. ¡Excelente trabajo de los líderes!')

      // Marcar auditorías vencidas si las hay
      const overdueCount = await AuditService.markOverdueAudits()
      if (overdueCount > 0) {
        console.log(`⏰ Marcadas ${overdueCount} auditorías como vencidas`)
      }

      process.exit(0)
    }

    let notificationsSent = 0
    let errors = 0

    for (const leader of pendingAuditsNearDue) {
      try {
        const daysUntilDue = Math.ceil(
          (new Date(leader.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        )

        let urgencyLevel: 'normal' | 'high' | 'urgent' = 'normal'
        let urgencyEmoji = '📝'
        let urgencyText = ''

        // Determinar nivel de urgencia
        if (leader.overdueCount > 0) {
          urgencyLevel = 'urgent'
          urgencyEmoji = '🚨'
          urgencyText = ' ¡VENCIDAS!'
        } else if (daysUntilDue <= 1) {
          urgencyLevel = 'urgent'
          urgencyEmoji = '🚨'
          urgencyText = ' ¡URGENTE!'
        } else if (daysUntilDue <= 3) {
          urgencyLevel = 'high'
          urgencyEmoji = '⚠️'
          urgencyText = ' ¡Próximo a vencer!'
        }

        // Construir mensaje personalizado
        let message = `${urgencyEmoji} Hola ${leader.leaderName},

Tienes ${leader.pendingCount} evaluaciones pendientes del equipo "${leader.teamName}".`

        if (leader.overdueCount > 0) {
          message += `\n\n🚨 ${leader.overdueCount} evaluaciones ya están VENCIDAS.`
        }

        if (leader.urgentCount > 0 && leader.overdueCount === 0) {
          message += `\n\n⚠️ ${leader.urgentCount} evaluaciones vencen en los próximos 3 días.`
        }

        if (daysUntilDue > 0 && leader.overdueCount === 0) {
          message += `\n\n📅 Días restantes para completar: ${daysUntilDue}`
        }

        message += `\n\n💡 Recuerda que las evaluaciones son importantes para el crecimiento y desarrollo de los miembros de tu equipo. Por favor, completa las evaluaciones lo antes posible.

¡Gracias por tu liderazgo! 🙏`

        await NotificationsService.store({
          title: `${urgencyEmoji} Recordatorio: Evaluaciones Pendientes${urgencyText}`,
          message,
          type: 'audit_reminder',
          priority: urgencyLevel,
          recipients: [leader.leaderEmail].toString(),
          sendNow: true
        })

        notificationsSent++

        console.log(`📧 Enviado recordatorio a ${leader.leaderName} (${leader.pendingCount} pendientes, ${leader.urgentCount} urgentes)`)

        // Pequeña pausa para no saturar el sistema
        await new Promise(resolve => setTimeout(resolve, 200))

      } catch (error) {
        console.error(`❌ Error enviando recordatorio a ${leader.leaderEmail}:`, error)
        errors++
      }
    }

    // Marcar auditorías vencidas
    console.log('\n⏰ Verificando auditorías vencidas...')
    const overdueCount = await AuditService.markOverdueAudits()
    if (overdueCount > 0) {
      console.log(`⚠️  Marcadas ${overdueCount} auditorías como vencidas`)
    }

    const endTime = new Date()
    const duration = endTime.getTime() - startTime.getTime()

    console.log(`\n✅ [${endTime.toISOString()}] Recordatorios procesados exitosamente`)
    console.log(`📊 Estadísticas:`)
    console.log(`   - Líderes identificados: ${pendingAuditsNearDue.length}`)
    console.log(`   - Notificaciones enviadas: ${notificationsSent}`)
    console.log(`   - Errores de envío: ${errors}`)
    console.log(`   - Auditorías marcadas como vencidas: ${overdueCount}`)
    console.log(`⏱️  Duración: ${Math.round(duration / 1000)}s`)

    if (errors > 0) {
      console.warn(`⚠️  Proceso completado con ${errors} errores`)
    }

  } catch (error) {
    const errorTime = new Date()
    console.error(`❌ [${errorTime.toISOString()}] Error en recordatorios semanales:`)
    console.error(error)
    process.exit(1)
  } finally {
    // Cerrar conexión a la base de datos
    try {
      await db.$client.end()
    } catch (e) {
      console.warn('⚠️  Advertencia: Error cerrando conexión a la base de datos')
    }
  }
}

// Función para formatear duración
function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${Math.round(ms / 1000)}s`
}

// Ejecutar solo si el script es llamado directamente
if (require.main === module) {
  main()
}

export { main as sendWeeklyReminders }