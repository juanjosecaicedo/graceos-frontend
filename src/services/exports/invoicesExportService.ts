// services/exports/invoicesExportService.ts
import { EntityExportService, ExportEntityConfig, ExportableRepository } from '@/types/export';
import { InvoicesExportRepository } from '@/repositories/exports/invoicesExportRepository';

export class InvoicesExportService implements EntityExportService {
  private repository: InvoicesExportRepository;

  constructor() {
    this.repository = new InvoicesExportRepository();
  }

  getEntityConfig(): ExportEntityConfig {
    return {
      name: 'facturas',
      displayName: 'Facturas',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'invoiceNumber', label: 'Número de Factura', type: 'string' },
        { key: 'prefix', label: 'Prefijo', type: 'string' },
        { key: 'customerName', label: 'Cliente', type: 'string' },
        { key: 'customerIdentification', label: 'NIT/Cédula Cliente', type: 'string' },
        { key: 'totalAmount', label: 'Total', type: 'number' },
        { key: 'status', label: 'Estado', type: 'enum' },
        { key: 'issueDate', label: 'Fecha de Emisión', type: 'date' },
        { key: 'dueDate', label: 'Fecha de Vencimiento', type: 'date' },
        { key: 'churchName', label: 'Iglesia', type: 'string' },
        { key: 'provider', label: 'Proveedor', type: 'string' },
        { key: 'createdAt', label: 'Fecha de Registro', type: 'date' }
      ],
      defaultFields: ['invoiceNumber', 'customerName', 'totalAmount', 'status', 'issueDate', 'churchName'],
      filterableFields: [
        {
          key: 'search',
          label: 'Buscar por número o cliente',
          type: 'search'
        },
        {
          key: 'status',
          label: 'Estado',
          type: 'select',
          options: [
            { value: 'draft', label: 'Borrador' },
            { value: 'sent', label: 'Enviada' },
            { value: 'paid', label: 'Pagada' },
            { value: 'cancelled', label: 'Cancelada' },
            { value: 'error', label: 'Error' }
          ]
        }
      ],
      dateFields: [
        { key: 'issueDate', label: 'Fecha de Emisión', dbField: 'issueDate' },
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
      issueDate: item.issueDate ? new Date(item.issueDate).toLocaleDateString('es-CO') : '',
      dueDate: item.dueDate ? new Date(item.dueDate).toLocaleDateString('es-CO') : '',
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('es-CO') : '',
      totalAmount: item.totalAmount ? `$${parseFloat(item.totalAmount).toLocaleString('es-CO')}` : '$0',
      status: this.formatStatus(item.status)
    }));
  }

  private formatStatus(status: string): string {
    const statuses: Record<string, string> = {
      'draft': 'Borrador',
      'sent': 'Enviada',
      'paid': 'Pagada',
      'cancelled': 'Cancelada',
      'error': 'Error'
    };
    return statuses[status] || status;
  }
}
