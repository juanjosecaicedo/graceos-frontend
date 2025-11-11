import { NewCommunicationTemplate, communicationTemplates } from "@/drizzle/schema";
import { CommunicationTemplateRepository } from "@/repositories/communicationTemplateRepository";
import { BaseService } from "@/services/baseService";

class CommunicationTemplateServiceClass extends BaseService<typeof CommunicationTemplateRepository, NewCommunicationTemplate, any> {
  constructor() {
    super(CommunicationTemplateRepository);
  }

  /**
   * Get communicationTemplate by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: communicationTemplates.name, type: 'search' as const },
      churchIds: { field: communicationTemplates.churchId, type: 'in' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: communicationTemplates.name,
      createdAt: communicationTemplates.createdAt,
      updatedAt: communicationTemplates.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: communicationTemplates.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewCommunicationTemplate): Promise<NewCommunicationTemplate> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewCommunicationTemplate>): Promise<Partial<NewCommunicationTemplate>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const CommunicationTemplateService = new CommunicationTemplateServiceClass();
