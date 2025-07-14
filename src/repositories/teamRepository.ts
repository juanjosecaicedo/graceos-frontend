import { NewTeam, teams } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class TeamRepositoryClass extends BaseRepository<typeof teams, NewTeam, any> {
  constructor() {
    super(teams, teams.id);
  }

  /**
   * Find team by name
   */
  async findByName(name: string) {
    return super.findBy(teams.name, name, 1);
  }

  /**
   * Get all teams with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: teams.name, type: 'search' as const },
      type: { field: teams.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: teams.name,
      createdAt: teams.createdAt,
      updatedAt: teams.updatedAt
    };

    const defaultSort = { field: teams.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const TeamRepository = new TeamRepositoryClass();
