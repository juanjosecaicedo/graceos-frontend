// lib/exportFactory.ts
import { UniversalExportService } from '@/lib/baseExportService';
import { EntityExportService } from '@/types/export';
import { InventoryExportService } from '@/services/exports/inventoryExportService';
import { MembersExportService } from '@/services/exports/membersExportService';
import { ChurchesExportService } from '@/services/exports/churchesExportService';
import { EventsExportService } from '@/services/exports/eventsExportService';
import { IncomesExportService } from '@/services/exports/incomesExportService';
import { ExpensesExportService } from '@/services/exports/expensesExportService';
import { InvoicesExportService } from '@/services/exports/invoicesExportService';
import { CoursesExportService } from '@/services/exports/coursesExportService';

export type ExportableEntity = 'inventory' | 'members' | 'churches' | 'events' | 'incomes' | 'expenses' | 'invoices' | 'courses';

export class ExportServiceFactory {
  private static services: Map<ExportableEntity, EntityExportService> = new Map();

  /**
   * Get export service for a specific entity
   */
  static getExportService(entity: ExportableEntity): UniversalExportService {
    if (!this.services.has(entity)) {
      this.services.set(entity, this.createEntityService(entity));
    }

    const entityService = this.services.get(entity)!;
    return new UniversalExportService(entityService);
  }

  /**
   * Create entity service instance
   */
  private static createEntityService(entity: ExportableEntity): EntityExportService {
    switch (entity) {
      case 'inventory':
        return new InventoryExportService();
      case 'members':
        return new MembersExportService();
      case 'churches':
        return new ChurchesExportService();
      case 'events':
        return new EventsExportService();
      case 'incomes':
        return new IncomesExportService();
      case 'expenses':
        return new ExpensesExportService();
      case 'invoices':
        return new InvoicesExportService();
      case 'courses':
        return new CoursesExportService();
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * Get all available entities
   */
  static getAvailableEntities(): { key: ExportableEntity; label: string }[] {
    return [
      { key: 'inventory', label: 'Inventario' },
      { key: 'members', label: 'Miembros' },
      { key: 'churches', label: 'Iglesias' },
      { key: 'events', label: 'Eventos' },
      { key: 'incomes', label: 'Ingresos' },
      { key: 'expenses', label: 'Gastos' },
      { key: 'invoices', label: 'Facturas' },
      { key: 'courses', label: 'Cursos' }
    ];
  }

  /**
   * Get entity configuration
   */
  static getEntityConfig(entity: ExportableEntity) {
    const service = this.getExportService(entity);
    return service.getEntityConfig();
  }

  /**
   * Bulk export multiple entities
   */
  static async bulkExport(
    entities: ExportableEntity[],
    format: 'csv' | 'excel' | 'pdf',
    options: {
      filters?: Record<string, any>;
      dateRange?: { startDate?: string; endDate?: string; dateField?: string };
    } = {}
  ): Promise<Record<ExportableEntity, any>> {
    const results: Record<string, any> = {};

    for (const entity of entities) {
      try {
        const service = this.getExportService(entity);
        const config = service.getEntityConfig();

        results[entity] = await service.export({
          format,
          entityConfig: config,
          filters: options.filters,
          dateRange: options.dateRange,
          filename: `${config.name}_bulk_export`
        });
      } catch (error) {
        results[entity] = {
          success: false,
          error: error instanceof Error ? error.message : 'Error desconocido'
        };
      }
    }

    return results;
  }
}