// services/exports/incomesExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { IncomesExportRepository } from '@/repositories/exports/incomesExportRepository';

export class IncomesExportService implements EntityExportService {
  private repository: IncomesExportRepository;

  constructor() {
    this.repository = new IncomesExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'ingresos',
      displayName: 'Ingresos',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'Concepto', type: 'string' },
        { key: 'amount', label: 'Monto', type: 'number' },
        { key: 'categoryName', label: 'Categoría', type: 'string' },
        { key: 'date', label: 'Fecha', type: 'date' },
        { key: 'churchName', label: 'Iglesia', type: 'string' },
        { key: 'donor', label: 'Donante', type: 'string' },
        { key: 'memberName', label: 'Miembro Relacionado', type: 'string' },
        { key: 'createdAt', label: 'Fecha de Registro', type: 'date' }
      ],
      defaultFields: ['name', 'amount', 'categoryName', 'date', 'churchName'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por concepto/donante',
          type: 'search'
        },
        {
          key: 'categoryId',
          label: 'Categoría',
          type: 'select',
          getOptions: async () => {
            const result = await this.repository.getDistinctCategories();
            return result.map(cat => ({ value: String(cat.id), label: cat.name }));
          }
        }
      ],
      dateFields: [
        { key: 'date', label: 'Fecha de Ingreso', dbField: 'date' },
        { key: 'createdAt', label: 'Fecha de Registro', dbField: 'createdAt' }
      ]
    };
  }

  getRepository(): ExportableRepository {
    return this.repository;
  }

  async getFilterOptions(): Promise<Record<string, any>> {
    const config = this.getEntityConfig();
    const options: Record<string, any> = {};

    for (const field of config.filterableFields || []) {
      if (field.getOptions) {
        options[field.key] = await field.getOptions();
      }
    }

    return options;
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
