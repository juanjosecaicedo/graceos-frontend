import {NewUser, users} from "@/drizzle/schema";
import {UserRepository} from "@/repositories/userRepository";
import {BaseService} from "@/lib/baseService";
import * as bcrypt from "bcryptjs";

class UserServiceClass extends BaseService<typeof UserRepository, NewUser, any> {
  constructor() {
    super(UserRepository);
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
      search: {field: users.email, type: 'search' as const},
      status: {field: users.status, type: 'exact' as const}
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
    return {field: users.createdAt, direction: 'desc' as const};
  }

  /**
   * Hash password before creating user
   */
  protected async beforeCreate(user: NewUser): Promise<NewUser> {
    user.password = await bcrypt.hash(user.password, 12);
    return user;
  }

  /**
   * Hash password before updating user if password is provided
   */
  protected async beforeUpdate(id: number, data: Partial<NewUser>): Promise<Partial<NewUser>> {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 12);
    }
    return data;
  }


  // @ts-ignore
  protected async afterCreate(user): Promise<NewUser> {
    if (user.passowrd) {
      delete user.password
    }
    return user;
  }

  protected async afterUpdate(id: number, result: any): Promise<void> {
    return this.hidePassword(result)
  }

  private hidePassword(result: any) {
    const data = result[0]

    if (data.password) {
      delete data.password
    }
    result[0] = data
    return result;
  }

}

export const UserService = new UserServiceClass();
