import {NewMember, members, churches} from "@/drizzle/schema";
import {MemberRepository} from "@/repositories/memberRepository";
import {BaseService} from "@/lib/baseService";
import {db} from "@/drizzle/db";
import {eq} from "drizzle-orm";

class MemberServiceClass extends BaseService<typeof MemberRepository, NewMember, any> {
  constructor() {
    super(MemberRepository);
  }


  /**
   * Get member by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: {field: members.firstName, type: 'search' as const},
      status: {field: members.status, type: 'exact' as const}
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      firstName: members.firstName,
      lastName: members.lastName,
      createdAt: members.createdAt,
      updatedAt: members.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return {field: members.createdAt, direction: 'desc' as const};
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: NewMember): Promise<NewMember> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<NewMember>): Promise<Partial<NewMember>> {
    // Add any pre-processing logic here
    return data;
  }

  public async getStatistics() {
    const totalMembers = await this.repository.count();
    const totalMembersCurrentMonth = await this.repository.getTotalMembersCurrentMonth();
    const totalMembersPreviousMonth = await this.repository.getTotalMembersPreviousMonth();
    const memberGrowthChartData = await this.repository.getMemberGrowthChartData();

    let growthPercentage = 0;

    if (totalMembersPreviousMonth === 0) {
      growthPercentage = totalMembersCurrentMonth > 0 ? 100 : 0;
    } else {
      growthPercentage = ((totalMembersCurrentMonth - totalMembersPreviousMonth) / totalMembersPreviousMonth) * 100;
    }


    return {
      totalMembersCurrentMonth,
      totalMembersPreviousMonth,
      growthPercentage: Math.round(growthPercentage * 10) / 10,
      totalMembers: totalMembers,
      memberGrowthChartData,
    }
  }


  async getMembersForField() {
    const data = await db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      eq(members.status, 'activo')
    )
    return {data}
  }

  public async getMembersForChurch(churchId: number) {
    return db.select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      email: members.email,
      color: members.color,
    }).from(members).where(
      eq(members.churchId, churchId)
    );
  }
}

export const MemberService = new MemberServiceClass();
