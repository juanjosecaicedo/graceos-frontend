// services/exports/coursesExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { CoursesExportRepository } from '@/repositories/exports/coursesExportRepository';

export class CoursesExportService implements EntityExportService {
  private repository: CoursesExportRepository;

  constructor() {
    this.repository = new CoursesExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'cursos',
      displayName: 'Cursos e Inscritos',
      fields: [
        { key: 'id', label: 'ID Curso', type: 'number' },
        { key: 'title', label: 'Título del Curso', type: 'string' },
        { key: 'level', label: 'Nivel', type: 'enum' },
        { key: 'churchName', label: 'Iglesia', type: 'string' },
        { key: 'enrolledMemberName', label: 'Miembro Inscrito', type: 'string' },
        { key: 'enrollmentStatus', label: 'Estado Inscripción', type: 'enum' },
        { key: 'progress', label: 'Progreso (%)', type: 'number' },
        { key: 'status', label: 'Estado Curso', type: 'enum' },
        { key: 'createdAt', label: 'Fecha de Creación', type: 'date' }
      ],
      defaultFields: ['title', 'level', 'churchName', 'enrolledMemberName', 'enrollmentStatus', 'progress'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por título o miembro',
          type: 'search'
        },
        {
          key: 'level',
          label: 'Nivel',
          type: 'select',
          options: [
            { value: 'basico', label: 'Básico' },
            { value: 'intermedio', label: 'Intermedio' },
            { value: 'avanzado', label: 'Avanzado' }
          ]
        }
      ],
      dateFields: [
        { key: 'createdAt', label: 'Fecha de Creación', dbField: 'createdAt' }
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
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('es-CO') : '',
      level: item.level ? item.level.charAt(0).toUpperCase() + item.level.slice(1) : '',
      status: item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : '',
      enrollmentStatus: item.enrollmentStatus ? item.enrollmentStatus.charAt(0).toUpperCase() + item.enrollmentStatus.slice(1) : 'No Inscrito',
      progress: item.progress ? `${item.progress}%` : '0%'
    }));
  }
}
