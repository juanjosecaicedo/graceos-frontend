import { NewMember, members } from "@/drizzle/schema";
import { BaseRepository } from "@/lib/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class MemberRepositoryClass extends BaseRepository<typeof members, NewMember, any> {
  constructor() {
    super(members, members.id);
  }

  /**
   * Find member by name
   */
  async findByName(name: string) {
    return super.findBy(members.firstName, name, 1);
  }

  /**
   * Get all members with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: members.firstName, type: 'search' as const },
      type: { field: members.firstName, type: 'exact' as const }
    };

    const sortConfig = {
      name: members.firstName,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt
    };

    const defaultSort = { field: members.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const MemberRepository = new MemberRepositoryClass();
