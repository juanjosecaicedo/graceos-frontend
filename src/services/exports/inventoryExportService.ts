import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { InventoryExportRepository } from '@/repositories/exports/inventoryExportRepository';

export class InventoryExportService implements EntityExportService {
  private repository: InventoryExportRepository;

  constructor() {
    this.repository = new InventoryExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'inventario',
      displayName: 'Inventario',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'Nombre', type: 'string' },
        { key: 'description', label: 'Descripción', type: 'string' },
        { key: 'code', label: 'Código', type: 'string' },
        { key: 'category', label: 'Categoría', type: 'string' },
        { key: 'condition', label: 'Condición', type: 'enum' },
        { key: 'location', label: 'Ubicación', type: 'string' },
        {
          key: 'acquisitionValue',
          label: 'Valor de Adquisición',
          type: 'number',
          format: (value) => `$${parseFloat(value || 0).toLocaleString('es-CO')}`
        },
        {
          key: 'acquisitionDate',
          label: 'Fecha de Adquisición',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleDateString('es-CO') : ''
        },
        { key: 'responsible', label: 'Responsable', type: 'string' },
        { key: 'notes', label: 'Notas', type: 'string' },
        {
          key: 'createdAt',
          label: 'Fecha de Creación',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleString('es-CO') : ''
        },
        {
          key: 'updatedAt',
          label: 'Última Actualización',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleString('es-CO') : ''
        }
      ],
      defaultFields: ['name', 'code', 'category', 'condition', 'location', 'acquisitionValue', 'responsible'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por nombre',
          type: 'search'
        },
        {
          key: 'category',
          label: 'Categoría',
          type: 'select',
          getOptions: async () => {
            const categories = await this.repository.getDistinctValues('category');
            return categories.map(cat => ({ value: cat, label: cat }));
          }
        },
        {
          key: 'location',
          label: 'Ubicación',
          type: 'select',
          getOptions: async () => {
            const locations = await this.repository.getDistinctValues('location');
            return locations.map(loc => ({ value: loc, label: loc }));
          }
        },
        {
          key: 'condition',
          label: 'Condición',
          type: 'select',
          options: [
            { value: 'nuevo', label: 'Nuevo' },
            { value: 'bueno', label: 'Bueno' },
            { value: 'usado', label: 'Usado' },
            { value: 'reparado', label: 'Reparado' },
            { value: 'dañado', label: 'Dañado' },
            { value: 'fuera_servicio', label: 'Fuera de Servicio' }
          ]
        }
      ],
      dateFields: [
        { key: 'createdAt', label: 'Fecha de Creación', dbField: 'createdAt' },
        { key: 'updatedAt', label: 'Última Actualización', dbField: 'updatedAt' },
        { key: 'acquisitionDate', label: 'Fecha de Adquisición', dbField: 'acquisitionDate' }
      ]
    };
  }

  getRepository(): ExportableRepository {
    return this.repository;
  }

  async getFilterOptions(): Promise<Record<string, any>> {
    const config = this.getEntityConfig();
    const options: Record<string, any> = {};

    // Get dynamic options for filterable fields
    for (const field of config.filterableFields || []) {
      if (field.getOptions) {
        options[field.key] = await field.getOptions();
      } else if (field.options) {
        options[field.key] = field.options;
      }
    }

    // Get date range bounds
    if (config.dateFields && config.dateFields.length > 0) {
      const bounds = await this.repository.getDateRangeBounds(
        this.repository['getDbField'](config.dateFields[0].key)
      );
      options.dateRangeBounds = bounds;
    }

    return options;
  }

  async beforeExport(data: any[]): Promise<any[]> {
    // Apply custom formatting or data transformation
    return data.map(item => ({
      ...item,
      // Format currency values
      acquisitionValue: item.acquisitionValue ?
        `$${parseFloat(item.acquisitionValue).toLocaleString('es-CO')}` :
        '$0',
      // Format conditions
      condition: item.condition ?
        item.condition.charAt(0).toUpperCase() + item.condition.slice(1).replace('_', ' ') :
        ''
    }));
  }
}