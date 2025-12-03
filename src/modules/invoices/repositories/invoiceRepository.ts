import { NewInvoice, invoices } from "@/modules/invoices/db-schema/invoices";
import { invoiceMeta } from "@/modules/invoices/db-schema/invoice_meta";
import { BaseRepository, MetaConfig } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class InvoiceRepositoryClass extends BaseRepository<typeof invoices, NewInvoice, any> {
  constructor() {
    const metaConfig: MetaConfig = {
      table: invoiceMeta,
      ownerField: invoiceMeta.invoiceId,
      nameField: invoiceMeta.name,
      valueField: invoiceMeta.value,
      visibleField: invoiceMeta.visible,
    };
    super(invoices, invoices.id, metaConfig);
  }

  /**
   * Get all invoices with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' | 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const InvoiceRepository = new InvoiceRepositoryClass();
