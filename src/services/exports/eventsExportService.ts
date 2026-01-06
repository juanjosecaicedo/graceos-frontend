// services/exports/eventsExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { EventsExportRepository } from '@/repositories/exports/eventsExportRepository';

export class EventsExportService implements EntityExportService {
  private repository: EventsExportRepository;

  constructor() {
    this.repository = new EventsExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'eventos',
      displayName: 'Eventos',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'title', label: 'Título', type: 'string' },
        { key: 'churchName', label: 'Iglesia', type: 'string' },
        { key: 'category', label: 'Categoría', type: 'enum' },
        { key: 'start', label: 'Inicio', type: 'date' },
        { key: 'end', label: 'Fin', type: 'date' },
        { key: 'location', label: 'Ubicación', type: 'string' },
        { key: 'expectedAttendees', label: 'Asistentes Esperados', type: 'number' },
        { key: 'description', label: 'Descripción', type: 'string' },
        { key: 'createdAt', label: 'Fecha de Creación', type: 'date' }
      ],
      defaultFields: ['title', 'churchName', 'category', 'start', 'location', 'expectedAttendees'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por título',
          type: 'search'
        },
        {
          key: 'category',
          label: 'Categoría',
          type: 'select',
          options: [
            { value: 'culto', label: 'Culto' },
            { value: 'reunión', label: 'Reunión' },
            { value: 'retiro', label: 'Retiro' },
            { value: 'conferencia', label: 'Conferencia' },
            { value: 'taller', label: 'Taller' },
            { value: 'evento_especial', label: 'Evento Especial' },
            { value: 'otro', label: 'Otro' }
          ]
        }
      ],
      dateFields: [
        { key: 'start', label: 'Fecha del Evento', dbField: 'start' },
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
      if (field.options) {
        options[field.key] = field.options;
      }
    }

    return options;
  }

  async beforeExport(data: any[]): Promise<any[]> {
    return data.map(item => ({
      ...item,
      start: item.start ? new Date(item.start).toLocaleString('es-CO') : '',
      end: item.end ? new Date(item.end).toLocaleString('es-CO') : '',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('es-CO') : '',
      category: item.category ? item.category.charAt(0).toUpperCase() + item.category.slice(1).replace('_', ' ') : ''
    }));
  }
}
