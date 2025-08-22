import {churches, NewUser, roles, users} from "@/drizzle/schema";
import {BaseRepository} from "@/lib/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq} from "drizzle-orm";

class UserRepositoryClass extends BaseRepository<typeof users, NewUser, any> {
  constructor() {
    super(users, users.id);
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string) {
    return super.findBy(users.email, email, 1);
  }

  /**
   * Get all users with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, status?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: users.email, type: 'search' as const},
      status: {field: users.status, type: 'exact' as const},
      churchId: {field: users.churchId, type: 'exact' as const},
    };

    const sortConfig = {
      email: users.email,
      status: users.status,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    };

    const defaultSort = {field: users.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = this.db.select({
      id: this.table.id,
      churchId: this.table.churchId,
      church: {
        name: churches.name,
        type: churches.type,
      },
      email: this.table.email,
      firstName: this.table.firstName,
      lastName: this.table.lastName,
      phone: this.table.phone,
      avatar: this.table.avatar,
      color: this.table.color,
      roleId: this.table.roleId,
      role: {
        name: roles.name,
        color: roles.color,
        systemRole: roles.systemRole,
      },
      notes: this.table.notes,
      isGlobal: this.table.isGlobal,
      status: this.table.status,
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,
    })
      .from(this.table)
      .leftJoin(churches, eq(this.table.churchId, churches.id))
      .leftJoin(roles, eq(this.table.roleId, roles.id))

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);

    const data = await finalQuery;

    // Get total count
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }
}

export const UserRepository = new UserRepositoryClass();
