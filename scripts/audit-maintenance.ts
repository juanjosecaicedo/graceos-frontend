#!/usr/bin/env node
// scripts/audit-maintenance.ts
/**
 * Script de mantenimiento para el sistema de auditorías
 * - Limpia auditorías antiguas
 * - Genera reportes mensuales
 * - Actualiza estadísticas
 * Se ejecuta el primer día de cada mes
 */

import {config} from 'dotenv'
import {resolve} from 'path'

// Cargar variables de entorno
config({path: resolve(__dirname, '../.env')})

import {db} from '../src/drizzle/db'
import {AuditService} from '../src/services/auditService'
import {memberAudits, auditSchedules} from '../src/drizzle/schema'
import {eq, and, sql, lt} from 'drizzle-orm'
import {writeFileSync, mkdirSync, existsSync} from 'fs'
import {join} from 'path'

interface MonthlyReport {
  period: string
  totalAudits: number
  completionRate: number
  averageScore: number
  teamStats: Array<{
    teamName: string
    completionRate: number
    averageScore: number
    totalAudits: number
  }>
  categoryStats: Array<{
    categoryName: string
    averageScore: number
    totalEvaluations: number
  }>
  summary: {
    topPerformingTeams: string[]
    improvementAreas: string[]
    recommendations: string[]
  }
}

async function main() {
  const startTime = new Date()
  console.log(`🔧 [${startTime.toISOString()}] Iniciando mantenimiento de auditorías`)

  try {
    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentYear = now.getFullYear()
    const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1
    const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear

    console.log(`📅 Procesando mantenimiento para ${currentMonth}/${currentYear}`)
    console.log(`📊 Generando reporte del mes: ${lastMonth}/${lastMonthYear}`)

    let cleanupCount = 0
    let schedulesUpdated = 0
    let reportGenerated = false

    // 1. Limpiar auditorías muy antiguas (más de 2 años)
    console.log('\n🗑️  Limpiando auditorías antiguas...')
    const cleanupCutoff = new Date()
    cleanupCutoff.setFullYear(cleanupCutoff.getFullYear() - 2)

    const oldAuditsResult = await db
      .select({count: sql<number>`COUNT(*)`})
      .from(memberAudits)
      .where(lt(memberAudits.createdAt, cleanupCutoff))

    cleanupCount = oldAuditsResult[0].count

    if (cleanupCount > 0) {
      console.log(`📋 Encontradas ${cleanupCount} auditorías de más de 2 años`)

      // Crear backup antes de eliminar (opcional)
      const backupDir = join(process.cwd(), 'storage', 'backups', 'audits')
      if (!existsSync(backupDir)) {
        mkdirSync(backupDir, {recursive: true})
      }

      const oldAudits = await db
        .select()
        .from(memberAudits)
        .where(lt(memberAudits.createdAt, cleanupCutoff))

      const backupPath = join(backupDir, `old-audits-${cleanupCutoff.getFullYear()}-${Date.now()}.json`)
      writeFileSync(backupPath, JSON.stringify(oldAudits, null, 2))
      console.log(`💾 Backup creado: ${backupPath}`)

      await db
        .delete(memberAudits)
        .where(lt(memberAudits.createdAt, cleanupCutoff))

      console.log(`✅ Eliminadas ${cleanupCount} auditorías antiguas`)
    } else {
      console.log('✨ No hay auditorías antiguas que limpiar')
    }

    // 2. Actualizar schedules completados/vencidos
    console.log('\n📊 Actualizando estados de schedules...')
    const completedSchedules = await db
      .select()
      .from(auditSchedules)
      .where(and(
        eq(auditSchedules.status, 'activa'),
        lt(auditSchedules.dueDate, now)
      ))

    schedulesUpdated = completedSchedules.length

    for (const schedule of completedSchedules) {
      const stats = await AuditService.getAuditStatistics(schedule.quarter, schedule.year)

      const newStatus = stats.pending > 0 ? 'vencida' : 'completada'

      await db
        .update(auditSchedules)
        .set({status: newStatus})
        .where(eq(auditSchedules.id, schedule.id))

      console.log(`📈 Q${schedule.quarter} ${schedule.year}: ${schedule.status} → ${newStatus}`)
    }

    if (schedulesUpdated === 0) {
      console.log('✨ Todos los schedules están actualizados')
    }

    // 3. Generar reporte del mes anterior
    console.log('\n📈 Generando reporte mensual...')
    const report = await generateMonthlyReport(lastMonth, lastMonthYear)

    if (report.totalAudits > 0) {
      // Guardar reporte en archivo
      const reportsDir = join(process.cwd(), 'storage', 'reports', 'audits')
      if (!existsSync(reportsDir)) {
        mkdirSync(reportsDir, {recursive: true})
      }

      const reportPath = join(
        reportsDir,
        `audit-report-${lastMonthYear}-${lastMonth.toString().padStart(2, '0')}.json`
      )
      writeFileSync(reportPath, JSON.stringify(report, null, 2))

      console.log(`📄 Reporte generado: ${reportPath}`)
      console.log(`📊 Resumen del reporte:`)
      console.log(`   - Total auditorías: ${report.totalAudits}`)
      console.log(`   - Tasa de completitud: ${report.completionRate}%`)
      console.log(`   - Puntuación promedio: ${report.averageScore}/5`)

      reportGenerated = true

      // 4. Enviar reporte por email a administradores (opcional)
      if (report.totalAudits > 20) { // Solo si hay actividad significativa
        await sendMonthlyReportEmail(report)
      }
    } else {
      console.log('⚠️  No hay datos suficientes para generar reporte mensual')
    }

    // 5. Estadísticas generales del sistema
    console.log('\n🔍 Verificando salud general del sistema...')
    await performHealthCheck()

    const endTime = new Date()
    const duration = endTime.getTime() - startTime.getTime()

    console.log(`\n✅ [${endTime.toISOString()}] Mantenimiento completado exitosamente`)
    console.log(`📊 Resumen del mantenimiento:`)
    console.log(`   - Auditorías limpiadas: ${cleanupCount}`)
    console.log(`   - Schedules actualizados: ${schedulesUpdated}`)
    console.log(`   - Reporte generado: ${reportGenerated ? 'Sí' : 'No'}`)
    console.log(`⏱️  Duración total: ${Math.round(duration / 1000)}s`)

  } catch (error) {
    const errorTime = new Date()
    console.error(`❌ [${errorTime.toISOString()}] Error en mantenimiento:`)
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

async function generateMonthlyReport(month: number, year: number): Promise<MonthlyReport> {
  console.log(`📋 Generando reporte detallado para ${getMonthName(month)} ${year}`)

  // Obtener auditorías completadas del mes
  const startDate = new Date(year, month - 1, 1)
  const endDate = new Date(year, month, 0)

  const monthlyAudits = await db
    .select({
      id: memberAudits.id,
      teamId: memberAudits.teamId,
      categoryId: memberAudits.categoryId,
      score: memberAudits.score,
      status: memberAudits.status,
      completedAt: memberAudits.completedAt
    })
    .from(memberAudits)
    .where(and(
      sql`${memberAudits.completedAt}
      >=
      ${startDate}`,
      sql`${memberAudits.completedAt}
      <=
      ${endDate}`,
      eq(memberAudits.status, 'completada')
    ))

  const totalAudits = monthlyAudits.length
  const scores = monthlyAudits.filter(a => a.score).map(a => a.score!)
  const averageScore = scores.length > 0
    ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10
    : 0

  // TODO: Implementar estadísticas por equipo y categoría
  // Esto requeriría joins adicionales con las tablas teams y auditCategories
  const teamStats: any[] = []
  const categoryStats: any[] = []

  // Generar recomendaciones basadas en los datos
  const recommendations = []
  if (averageScore < 3) {
    recommendations.push("Considerar capacitación adicional para equipos con puntuaciones bajas")
  }
  if (totalAudits > 0 && averageScore >= 4) {
    recommendations.push("¡Excelente trabajo! Mantener las buenas prácticas actuales")
  }

  return {
    period: `${getMonthName(month)} ${year}`,
    totalAudits,
    completionRate: 100, // Solo auditorías completadas
    averageScore,
    teamStats,
    categoryStats,
    summary: {
      topPerformingTeams: [],
      improvementAreas: averageScore < 3 ? ["Mejorar puntuaciones generales"] : [],
      recommendations
    }
  }
}

async function performHealthCheck() {
  const now = new Date()
  const currentQuarter = Math.ceil((now.getMonth() + 1) / 3)
  const currentYear = now.getFullYear()

  const categories = await AuditService.getActiveCategories()
  const currentStats = await AuditService.getAuditStatistics(currentQuarter, currentYear)

  console.log(`🏥 Estado de salud del sistema:`)
  console.log(`   - Categorías activas: ${categories.length}`)
  console.log(`   - Auditorías Q${currentQuarter} ${currentYear}: ${currentStats.total}`)
  console.log(`   - Tasa de completitud actual: ${currentStats.completionRate}%`)

  const issues = []
  if (categories.length === 0) {
    issues.push("Sin categorías activas")
  }
  if (currentStats.total > 0 && currentStats.completionRate < 50) {
    issues.push("Baja tasa de completitud")
  }
  if (currentStats.overdue > currentStats.completed) {
    issues.push("Más auditorías vencidas que completadas")
  }

  if (issues.length > 0) {
    console.warn(`⚠️  Problemas detectados:`)
    issues.forEach(issue => console.warn(`     - ${issue}`))
  } else {
    console.log(`✅ Sistema funcionando correctamente`)
  }
}

async function sendMonthlyReportEmail(report: MonthlyReport) {
  try {
    const reportSummary = `📊 Reporte Mensual de Auditorías - ${report.period}

📈 Resumen General:
• Total de auditorías completadas: ${report.totalAudits}
• Puntuación promedio: ${report.averageScore}/5

${report.summary.recommendations.length > 0 ? `💡 Recomendaciones: ${report.summary.recommendations.map(r => `• ${r}`).join('\n')}` : ''}

📋 El reporte completo está disponible en el sistema de archivos.
`

    // Comentado por ahora - implementar cuando tengas configurados los usuarios admin
    /*
    await NotificationService.create({
      title: `📊 Reporte Mensual de Auditorías - ${report.period}`,
      message: reportSummary,
      type: 'monthly_report',
      priority: 'normal',
      recipients: ['admin@iglesia.com'], // Configurar emails de admin
      sendNow: true
    })
    */

    console.log('📧 Reporte enviado por email (simulado)')
  } catch (error) {
    console.error('❌ Error enviando reporte por email:', error)
  }
}

function getMonthName(month: number): string {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]
  return months[month - 1]
}

// Ejecutar solo si el script es llamado directamente
if (require.main === module) {
  main()
}

export {main as runMaintenance}