import { NewUser, users } from "@/drizzle/schema";
import { UserRepository } from "@/repositories/userRepository";
import { BaseService, ServiceContext } from "@/services/baseService";
import bcrypt from "bcrypt";

class UserServiceClass extends BaseService<typeof UserRepository, NewUser, any> {
  constructor() {
    super(UserRepository);
  }

  protected getEntityName(): string {
    return "Usuarios";
  }

  /**
   * Get user by email
   */
  async getByEmail(email: string) {
    return await (this.repository as any).findByEmail(email);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: users.email, type: 'search' as const },
      status: { field: users.status, type: 'exact' as const },
      roleId: { field: users.roleId, type: 'exact' as const },
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      email: users.email,
      status: users.status,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: users.createdAt, direction: 'desc' as const };
  }

  /**
   * Hash password before creating user
   */
  protected async beforeCreate(user: NewUser, ctx?: ServiceContext): Promise<NewUser> {
    user.password = await bcrypt.hash(user.password, 12);
    return user;
  }

  /**
   * Hash password before updating user if password is provided
   */
  protected async beforeUpdate(id: number, data: Partial<NewUser>, ctx?: ServiceContext): Promise<Partial<NewUser>> {
    if (data.password && data.password.trim() !== "") {
      data.password = await bcrypt.hash(data.password, 12);
    } else {
      // Prevent overwriting password with empty string if not provided or empty
      delete data.password;
    }
    return data;
  }

  // @ts-ignore
  protected async afterCreate(user: any, ctx?: ServiceContext): Promise<NewUser & { id: number }> {
    // Remove password from result before returning
    if (user && (user as any).password) {
      delete (user as any).password
    }
    return user;
  }

  protected async afterUpdate(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    return this.hidePassword(result);
  }

  private hidePassword(result: any) {
    const data = result?.[0]

    if (data && data.password) {
      delete data.password
      result[0] = data
    }
    return result;
  }
}

export const UserService = new UserServiceClass();
