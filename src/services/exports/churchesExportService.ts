// services/exports/churchesExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { ChurchesExportRepository } from '@/repositories/exports/churchesExportRepository';

export class ChurchesExportService implements EntityExportService {
  private repository: ChurchesExportRepository;

  constructor() {
    this.repository = new ChurchesExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'iglesias',
      displayName: 'Iglesias',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'Nombre', type: 'string' },
        { key: 'type', label: 'Tipo', type: 'enum' },
        { key: 'parentChurchName', label: 'Iglesia Padre', type: 'string' },
        { key: 'responsibleName', label: 'Responsable', type: 'string' },
        { key: 'address', label: 'Dirección', type: 'string' },
        { key: 'city', label: 'Ciudad', type: 'string' },
        { key: 'state', label: 'Departamento/Estado', type: 'string' },
        { key: 'phone', label: 'Teléfono', type: 'string' },
        { key: 'email', label: 'Correo Electrónico', type: 'string' },
        { key: 'foundationDate', label: 'Fecha de Fundación', type: 'date' },
        { key: 'status', label: 'Estado', type: 'enum' },
        { key: 'notes', label: 'Notas', type: 'string' },
        { key: 'createdAt', label: 'Fecha de Creación', type: 'date' }
      ],
      defaultFields: ['name', 'type', 'city', 'phone', 'responsibleName', 'status'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por nombre',
          type: 'search'
        },
        {
          key: 'type',
          label: 'Tipo',
          type: 'select',
          options: [
            { value: 'iglesia_hija', label: 'Iglesia Hija' },
            { value: 'celula', label: 'Célula' }
          ]
        },
        {
          key: 'status',
          label: 'Estado',
          type: 'select',
          options: [
            { value: 'activa', label: 'Activa' },
            { value: 'en_desarrollo', label: 'En Desarrollo' },
            { value: 'inactiva', label: 'Inactiva' }
          ]
        }
      ],
      dateFields: [
        { key: 'createdAt', label: 'Fecha de Creación', dbField: 'createdAt' },
        { key: 'foundationDate', label: 'Fecha de Fundación', dbField: 'foundationDate' }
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
      if (field.options) {
        options[field.key] = field.options;
      }
    }

    return options;
  }

  async beforeExport(data: any[]): Promise<any[]> {
    return data.map(item => ({
      ...item,
      foundationDate: item.foundationDate ? new Date(item.foundationDate).toLocaleDateString('es-CO') : '',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('es-CO') : '',
      type: item.type === 'iglesia_hija' ? 'Iglesia Hija' : item.type === 'celula' ? 'Célula' : item.type,
      status: item.status.charAt(0).toUpperCase() + item.status.slice(1)
    }));
  }
}
