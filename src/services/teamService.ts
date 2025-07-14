import { NewTeam, teams } from "@/drizzle/schema";
import { TeamRepository } from "@/repositories/teamRepository";
import { BaseService } from "@/lib/baseService";

class TeamServiceClass extends BaseService<typeof TeamRepository, NewTeam, any> {
  constructor() {
    super(TeamRepository);
  }

  /**
   * Get team by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: teams.name, type: 'search' as const },
      type: { field: teams.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: teams.name,
      createdAt: teams.createdAt,
      updatedAt: teams.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: teams.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewTeam): Promise<NewTeam> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewTeam>): Promise<Partial<NewTeam>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const TeamService = new TeamServiceClass();
