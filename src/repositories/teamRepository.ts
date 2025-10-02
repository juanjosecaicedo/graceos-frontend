import {NewTeam, teams} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";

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
      search: {field: teams.name, type: 'search' as const},
      type: {field: teams.name, type: 'exact' as const},
      churchId: {field: teams.churchId, type: 'exact' as const},
    };

    const sortConfig = {
      name: teams.name,
      createdAt: teams.createdAt,
      updatedAt: teams.updatedAt
    };

    const defaultSort = {field: teams.createdAt, direction: 'desc' as const};
    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    const data = await db.query.teams.findMany({
      where: criteria.where,
      limit: criteria.limit,
      offset: criteria.offset,
      with: {
        members: {
          with: {
            member: {
              columns: {
                id: true,
                firstName: true,
                email: true,
                lastName: true,
                color: true
              }
            },
          }
        },
      }
    })

    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    };
  }
}

export const TeamRepository = new TeamRepositoryClass();
