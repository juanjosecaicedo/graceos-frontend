import {NewMember, members} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";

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
      search: {field: members.firstName, type: 'search' as const},
      type: {field: members.firstName, type: 'exact' as const}
    };

    const sortConfig = {
      name: members.firstName,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt
    };

    const defaultSort = {field: members.createdAt, direction: 'desc' as const};

    const result = await super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
    result.data = await Promise.all(result.data.map(async member => {
      return {
        ...member,
        teams: await this.getTemasByMemberId(member.id) || []
      }
    }))

    return result;
  }

  async getTemasByMemberId(memberId: number) {
    const memberTeamsList = await db.query.memberTeams.findMany({
      where: (memberTeams, {eq}) => eq(memberTeams.memberId, memberId),
      with: {
        team: true
      }
    });
    return memberTeamsList.map(mt => mt.team);
  }
}

export const MemberRepository = new MemberRepositoryClass();
