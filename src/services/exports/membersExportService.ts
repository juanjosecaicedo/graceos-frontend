import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { MembersExportRepository } from '@/repositories/exports/membersExportRepository';

export class MembersExportService implements EntityExportService {
  private repository: MembersExportRepository;

  constructor() {
    this.repository = new MembersExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'miembros',
      displayName: 'Miembros',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'fullName', label: 'Nombre Completo', type: 'string' },
        { key: 'firstName', label: 'Nombres', type: 'string' },
        { key: 'lastName', label: 'Apellidos', type: 'string' },
        { key: 'documentType', label: 'Tipo de Documento', type: 'enum' },
        { key: 'documentNumber', label: 'Número de Documento', type: 'string' },
        { key: 'email', label: 'Correo Electrónico', type: 'string' },
        { key: 'phone', label: 'Teléfono', type: 'string' },
        { key: 'address', label: 'Dirección', type: 'string' },
        {
          key: 'birthDate',
          label: 'Fecha de Nacimiento',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleDateString('es-CO') : ''
        },
        { key: 'age', label: 'Edad', type: 'number' },
        { key: 'gender', label: 'Género', type: 'enum' },
        { key: 'maritalStatus', label: 'Estado Civil', type: 'enum' },
        {
          key: 'membershipDate',
          label: 'Fecha de Membresía',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleDateString('es-CO') : ''
        },
        {
          key: 'baptized',
          label: 'Bautizado',
          type: 'boolean',
          format: (value) => value ? 'Sí' : 'No'
        },
        {
          key: 'baptismDate',
          label: 'Fecha de Bautismo',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleDateString('es-CO') : ''
        },
        { key: 'spiritualLevel', label: 'Nivel Espiritual', type: 'string' },
        {
          key: 'isEmployee',
          label: 'Es Empleado',
          type: 'boolean',
          format: (value) => value ? 'Sí' : 'No'
        },
        { key: 'employeeId', label: 'ID Empleado', type: 'string' },
        { key: 'position', label: 'Cargo', type: 'string' },
        { key: 'department', label: 'Departamento', type: 'string' },
        {
          key: 'hireDate',
          label: 'Fecha de Contratación',
          type: 'date',
          format: (value) => value ? new Date(value).toLocaleDateString('es-CO') : ''
        },
        {
          key: 'salary',
          label: 'Salario',
          type: 'number',
          format: (value) => value ? `${parseFloat(value).toLocaleString('es-CO')}` : ''
        },
        { key: 'employmentStatus', label: 'Estado Laboral', type: 'enum' },
        { key: 'skills', label: 'Habilidades', type: 'string' },
        { key: 'availability', label: 'Disponibilidad', type: 'string' },
        { key: 'emergencyContact', label: 'Contacto de Emergencia', type: 'string' },
        { key: 'status', label: 'Estado', type: 'enum' },
        { key: 'notes', label: 'Notas', type: 'string' },
        {
          key: 'createdAt',
          label: 'Fecha de Registro',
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
      defaultFields: ['fullName', 'email', 'phone', 'membershipDate', 'baptized', 'spiritualLevel', 'status'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por nombre',
          type: 'search'
        },
        {
          key: 'gender',
          label: 'Género',
          type: 'select',
          options: [
            { value: 'masculino', label: 'Masculino' },
            { value: 'femenino', label: 'Femenino' },
            { value: 'otro', label: 'Otro' }
          ]
        },
        {
          key: 'maritalStatus',
          label: 'Estado Civil',
          type: 'select',
          options: [
            { value: 'soltero', label: 'Soltero' },
            { value: 'casado', label: 'Casado' },
            { value: 'divorciado', label: 'Divorciado' },
            { value: 'viudo', label: 'Viudo' }
          ]
        },
        {
          key: 'baptized',
          label: 'Bautizado',
          type: 'boolean'
        },
        {
          key: 'spiritualLevel',
          label: 'Nivel Espiritual',
          type: 'select',
          getOptions: async () => {
            const levels = await this.repository.getDistinctValues('spiritualLevel');
            return levels.map(level => ({ value: level, label: level }));
          }
        },
        {
          key: 'isEmployee',
          label: 'Es Empleado',
          type: 'boolean'
        },
        {
          key: 'department',
          label: 'Departamento',
          type: 'select',
          getOptions: async () => {
            const departments = await this.repository.getDistinctValues('department');
            return departments.map(dept => ({ value: dept, label: dept }));
          }
        },
        {
          key: 'employmentStatus',
          label: 'Estado Laboral',
          type: 'select',
          options: [
            { value: 'activo', label: 'Activo' },
            { value: 'inactivo', label: 'Inactivo' },
            { value: 'terminado', label: 'Terminado' },
            { value: 'en_licencia', label: 'En Licencia' }
          ]
        },
        {
          key: 'status',
          label: 'Estado del Miembro',
          type: 'select',
          options: [
            { value: 'activo', label: 'Activo' },
            { value: 'inactivo', label: 'Inactivo' },
            { value: 'transferido', label: 'Transferido' }
          ]
        }
      ],
      dateFields: [
        { key: 'createdAt', label: 'Fecha de Registro', dbField: 'createdAt' },
        { key: 'updatedAt', label: 'Última Actualización', dbField: 'updatedAt' },
        { key: 'membershipDate', label: 'Fecha de Membresía', dbField: 'membershipDate' },
        { key: 'birthDate', label: 'Fecha de Nacimiento', dbField: 'birthDate' },
        { key: 'baptismDate', label: 'Fecha de Bautismo', dbField: 'baptismDate' },
        { key: 'hireDate', label: 'Fecha de Contratación', dbField: 'hireDate' }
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

    // Get date range bounds for membership date
    if (config.dateFields && config.dateFields.length > 0) {
      const membershipDateField = config.dateFields.find(df => df.key === 'membershipDate');
      if (membershipDateField) {
        const bounds = await this.repository.getDateRangeBounds(
          this.repository['getDbField'](membershipDateField.key)
        );
        options.dateRangeBounds = bounds;
      }
    }

    return options;
  }

  async beforeExport(data: any[]): Promise<any[]> {
    // Apply custom formatting or data transformation
    return data.map(item => ({
      ...item,
      // Format document type
      documentType: item.documentType ?
        this.formatDocumentType(item.documentType) : '',
      // Format gender
      gender: item.gender ?
        item.gender.charAt(0).toUpperCase() + item.gender.slice(1) : '',
      // Format marital status
      maritalStatus: item.maritalStatus ?
        this.formatMaritalStatus(item.maritalStatus) : '',
      // Format spiritual level
      spiritualLevel: item.spiritualLevel ?
        this.formatSpiritualLevel(item.spiritualLevel) : '',
      // Format employment status
      employmentStatus: item.employmentStatus ?
        this.formatEmploymentStatus(item.employmentStatus) : '',
      // Format status
      status: item.status ?
        item.status.charAt(0).toUpperCase() + item.status.slice(1) : '',
      // Format salary
      salary: item.salary ?
        `${parseFloat(item.salary).toLocaleString('es-CO')}` : '',
      // Format booleans
      baptized: item.baptized ? 'Sí' : 'No',
      isEmployee: item.isEmployee ? 'Sí' : 'No'
    }));
  }

  private formatDocumentType(type: string): string {
    const types: Record<string, string> = {
      'cedula': 'Cédula de Ciudadanía',
      'pasaporte': 'Pasaporte',
      'cedula_extranjeria': 'Cédula de Extranjería',
      'tarjeta_identidad': 'Tarjeta de Identidad',
      'otro': 'Otro'
    };
    return types[type] || type;
  }

  private formatMaritalStatus(status: string): string {
    const statuses: Record<string, string> = {
      'soltero': 'Soltero(a)',
      'casado': 'Casado(a)',
      'divorciado': 'Divorciado(a)',
      'viudo': 'Viudo(a)'
    };
    return statuses[status] || status;
  }

  private formatSpiritualLevel(level: string): string {
    const levels: Record<string, string> = {
      'new_believer': 'Nuevo Creyente',
      'growing': 'En Crecimiento',
      'mature': 'Maduro',
      'leader': 'Líder'
    };
    return levels[level] || level;
  }

  private formatEmploymentStatus(status: string): string {
    const statuses: Record<string, string> = {
      'activo': 'Activo',
      'inactivo': 'Inactivo',
      'terminado': 'Terminado',
      'en_licencia': 'En Licencia'
    };
    return statuses[status] || status;
  }
}