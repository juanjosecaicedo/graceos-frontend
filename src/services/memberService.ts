import {NewMember, members} from "@/drizzle/schema";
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

}

export const MemberService = new MemberServiceClass();
