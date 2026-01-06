// services/exports/expensesExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { ExpensesExportRepository } from '@/repositories/exports/expensesExportRepository';

export class ExpensesExportService implements EntityExportService {
  private repository: ExpensesExportRepository;

  constructor() {
    this.repository = new ExpensesExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'gastos',
      displayName: 'Gastos',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'Concepto', type: 'string' },
        { key: 'amount', label: 'Monto', type: 'number' },
        { key: 'categoryName', label: 'Categoría', type: 'string' },
        { key: 'date', label: 'Fecha', type: 'date' },
        { key: 'churchName', label: 'Iglesia', type: 'string' },
        { key: 'createdAt', label: 'Fecha de Registro', type: 'date' }
      ],
      defaultFields: ['name', 'amount', 'categoryName', 'date', 'churchName'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por concepto',
          type: 'search'
        }
      ],
      dateFields: [
        { key: 'date', label: 'Fecha de Gasto', dbField: 'date' },
        { key: 'createdAt', label: 'Fecha de Registro', dbField: 'createdAt' }
      ]
    };
  }

  getRepository(): ExportableRepository {
    return this.repository;
  }

  async getFilterOptions(): Promise<Record<string, any>> {
    return {};
  }

  async beforeExport(data: any[]): Promise<any[]> {
    return data.map(item => ({
      ...item,
      date: item.date ? new Date(item.date).toLocaleDateString('es-CO') : '',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('es-CO') : '',
      amount: item.amount ? `$${parseFloat(item.amount).toLocaleString('es-CO')}` : '$0'
    }));
  }
}
