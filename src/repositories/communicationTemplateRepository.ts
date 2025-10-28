import { NewCommunicationTemplate, communicationTemplates } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class CommunicationTemplateRepositoryClass extends BaseRepository<typeof communicationTemplates, NewCommunicationTemplate, any> {
  constructor() {
    super(communicationTemplates, communicationTemplates.id);
  }

  /**
   * Find communicationTemplate by name
   */
  async findByName(name: string) {
    return super.findBy(communicationTemplates.name, name, 1);
  }

  /**
   * Get all communicationTemplates with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const CommunicationTemplateRepository = new CommunicationTemplateRepositoryClass();
