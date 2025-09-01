#!/usr/bin/env node
// scripts/audit-quarterly-creation.ts
/**
 * Script para crear auditorías trimestrales automáticamente
 * Se ejecuta cada trimestre via cron job
 */

import { config } from 'dotenv'
import { resolve } from 'path'

// Cargar variables de entorno
config({ path: resolve(__dirname, '../.env') })

import { db } from '../src/drizzle/db'
import { AuditService } from '../src/services/auditService'
import { memberAudits, auditSchedules } from '../src/drizzle/schema'
import { and, eq } from 'drizzle-orm'

async function main() {
  const startTime = new Date()
  console.log(`🚀 [${startTime.toISOString()}] Iniciando creación de auditorías trimestrales`)

  try {
    // Calcular trimestre y año actual
    const now = new Date()
    const quarter = Math.ceil((now.getMonth() + 1) / 3)
    const year = now.getFullYear()

    console.log(`📅 Procesando trimestre: Q${quarter} ${year}`)

    // Verificar si ya se ejecutó este trimestre
    const existingSchedule = await AuditService.getScheduleByPeriod(quarter, year)
    if (existingSchedule && existingSchedule.status !== 'programada') {
      console.log(`⚠️  Auditorías para Q${quarter} ${year} ya fueron procesadas. Estado: ${existingSchedule.status}`)
      process.exit(0)
    }

    // Verificar si hay categorías activas
    const categories = await AuditService.getActiveCategories()
    if (categories.length === 0) {
      console.log('❌ No hay categorías de auditoría activas. Abortando.')
      process.exit(1)
    }

    console.log(`✅ Encontradas ${categories.length} categorías activas:`)
    categories.forEach(cat => console.log(`   - ${cat.name}`))

    // Crear auditorías para el trimestre
    console.log('🔄 Creando auditorías trimestrales...')
    await AuditService.createQuarterlyAudits(quarter, year)

    // Enviar notificaciones iniciales a líderes
    console.log('📧 Enviando notificaciones a líderes...')
    await AuditService.sendLeaderNotifications(quarter, year)

    // Marcar schedule como notificación enviada
    if (existingSchedule) {
      await db
        .update(auditSchedules)
        .set({
          notificationSent: true,
          status: 'activa'
        })
        .where(and(
          eq(auditSchedules.quarter, quarter),
          eq(auditSchedules.year, year)
        ))
    }

    // Obtener estadísticas finales
    const stats = await AuditService.getAuditStatistics(quarter, year)

    const endTime = new Date()
    const duration = endTime.getTime() - startTime.getTime()

    console.log(`✅ [${endTime.toISOString()}] Proceso completado exitosamente`)
    console.log(`📊 Estadísticas:`)
    console.log(`   - Total de auditorías creadas: ${stats.total}`)
    console.log(`   - Pendientes: ${stats.pending}`)
    console.log(`   - Completadas: ${stats.completed}`)
    console.log(`⏱️  Duración: ${Math.round(duration / 1000)}s`)

  } catch (error) {
    const errorTime = new Date()
    console.error(`❌ [${errorTime.toISOString()}] Error en creación de auditorías:`)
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

// Función auxiliar para logging detallado
function logSection(title: string) {
  console.log('\n' + '═'.repeat(60))
  console.log(`📋 ${title}`)
  console.log('═'.repeat(60))
}

// Ejecutar solo si el script es llamado directamente
if (require.main === module) {
  main()
}

export { main as createQuarterlyAudits }