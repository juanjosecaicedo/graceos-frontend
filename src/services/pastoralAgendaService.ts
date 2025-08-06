import { NewPastoralAgenda, pastoralagendas } from "@/drizzle/schema";
import { PastoralAgendaRepository } from "@/repositories/pastoralAgendaRepository";
import { BaseService } from "@/lib/baseService";

class PastoralAgendaServiceClass extends BaseService<typeof PastoralAgendaRepository, NewPastoralAgenda, any> {
  constructor() {
    super(PastoralAgendaRepository);
  }

  /**
   * Get pastoralAgenda by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: pastoralagendas.name, type: 'search' as const },
      type: { field: pastoralagendas.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: pastoralagendas.name,
      createdAt: pastoralagendas.createdAt,
      updatedAt: pastoralagendas.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: pastoralagendas.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewPastoralAgenda): Promise<NewPastoralAgenda> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewPastoralAgenda>): Promise<Partial<NewPastoralAgenda>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const PastoralAgendaService = new PastoralAgendaServiceClass();
