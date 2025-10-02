import {NewUser, users} from "@/drizzle/schema";
import {UserRepository} from "@/repositories/userRepository";
import {BaseService, ServiceContext} from "@/services/baseService";
import * as bcrypt from "bcrypt";
import { AuditLogService } from "@/services/auditLogService";
import {id} from "date-fns/locale";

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
      status: {field: users.status, type: 'exact' as const},
      churchId: {field: users.churchId, type: 'exact' as const},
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
  protected async beforeCreate(user: NewUser, ctx?: ServiceContext): Promise<NewUser> {
    user.password = await bcrypt.hash(user.password, 12);
    return user;
  }

  /**
   * Hash password before updating user if password is provided
   */
  protected async beforeUpdate(id: number, data: Partial<NewUser>, ctx?: ServiceContext): Promise<Partial<NewUser>> {
    console.log(data)
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 12);
    }
    return data;
  }


  // @ts-ignore
  protected async afterCreate(user: any, ctx?: ServiceContext): Promise<NewUser & { id: number }> {
    if (user && (user as any).password) {
      delete (user as any).password
    }

    // Audit log via event
    if (ctx?.request && ctx?.userId) {
      try {
        const fullName = `${user.firstName} ${user.lastName}`
        await AuditLogService.record(ctx.request, {
          action: "CREATE",
          entity: "users",
          entityId: String(user.id),
          description: `Usuario creado: ${fullName.includes("undefined") ? id : fullName}`,
          metadata: { payload: { ...user, password: undefined } },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterCreate) failed:", e)
      }
    }
    return user;
  }

  protected async afterUpdate(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    const sanitized = this.hidePassword(result)

    if (ctx?.request && ctx?.userId) {
      try {
        const fullName = `${result.firstName} ${result.lastName}`
        await AuditLogService.record(ctx.request, {
          action: "UPDATE",
          entity: "users",
          entityId: String(id),
          description: `Usuario actualizado: ${fullName.includes("undefined") ? id : fullName}`,
          metadata: { result: sanitized },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterUpdate) failed:", e)
      }
    }
    return sanitized
  }

  private hidePassword(result: any) {
    const data = result?.[0]

    if (data && data.password) {
      delete data.password
      result[0] = data
    }
    return result;
  }

  protected async afterDelete(id: number, result: any, ctx?: ServiceContext): Promise<any> {
    if (ctx?.request && ctx?.userId) {
      try {
        await AuditLogService.record(ctx.request, {
          action: "DELETE",
          entity: "users",
          entityId: String(id),
          description: `Usuario eliminado: ${id}`,
          metadata: { result },
          success: true,
          userId: ctx.userId,
        } as any)
      } catch (e) {
        console.error("Audit log (afterDelete) failed:", e)
      }
    }
    return result
  }
}

export const UserService = new UserServiceClass();
