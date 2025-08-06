import { NewPastoralAgenda, pastoralagendas } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class PastoralAgendaRepositoryClass extends BaseRepository<typeof pastoralagendas, NewPastoralAgenda, any> {
  constructor() {
    super(pastoralagendas, pastoralagendas.id);
  }

  /**
   * Find pastoralAgenda by name
   */
  async findByName(name: string) {
    return super.findBy(pastoralagendas.name, name, 1);
  }

  /**
   * Get all pastoralagendas with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: pastoralagendas.name, type: 'search' as const },
      type: { field: pastoralagendas.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: pastoralagendas.name,
      createdAt: pastoralagendas.createdAt,
      updatedAt: pastoralagendas.updatedAt
    };

    const defaultSort = { field: pastoralagendas.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const PastoralAgendaRepository = new PastoralAgendaRepositoryClass();
