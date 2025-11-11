import { BaseRepository } from "@/repositories/baseRepository"
import { and, desc, eq, ilike, inArray, like, or, sql } from "drizzle-orm"
import { NewResource, NewResourceVisibility, resourceVisibilities, resources } from "@/drizzle/schema/resources"
import { churches } from "@/modules/churches/db-schema/churches"

class ResourceRepositoryClass extends BaseRepository<typeof resources, NewResource, any> {
  constructor() {
    super(resources, resources.id)
  }

  protected buildFilters(filters: Record<string, any>) {
    const where: any[] = []

    if (filters.search) {
      const term = `%${filters.search}%`
      where.push(or(like(resources.title, term), like(resources.description, term)))
    }

    if (filters.type) {
      where.push(eq(resources.type, filters.type))
    }

    if (filters.category) {
      where.push(eq(resources.category, filters.category))
    }

    // Visibility scope: only resources visible to provided churchIds
    if (filters.visibleChurchIds && Array.isArray(filters.visibleChurchIds) && filters.visibleChurchIds.length > 0) {
      where.push(sql`EXISTS (SELECT 1 FROM ${resourceVisibilities} rv WHERE rv.resource_id = ${resources.id} AND rv.church_id IN (${sql.join(filters.visibleChurchIds)}))`)
    }

    return where.length > 0 ? and(...where) : undefined
  }

  async getAllPaginated(page = 1, perPage = 10, filters: Record<string, any> = {}, sort: { field?: any, direction?: 'asc' | 'desc' } = {}) {
    const offset = (page - 1) * perPage
    const where = this.buildFilters(filters)

    let base = this.db.select().from(resources)
    if (where) base = (base as any).where(where)

    const orderBy = sort.field ? [sort.direction === 'asc' ? sort.field : desc(sort.field)] : [desc(resources.createdAt)]

    const data = await (base as any).orderBy(...orderBy).limit(perPage).offset(offset)

    // total using Drizzle typed select to avoid ResultSetHeader typing issues
    let totalQuery = this.db.select({ count: sql<number>`COUNT(*)`.as('count') }).from(resources) as any
    if (where) totalQuery = totalQuery.where(where)
    const totalRows = await totalQuery
    const count = Number(totalRows?.[0]?.count ?? 0)

    return {
      data,
      total: Number(count || 0),
      page,
      perPage,
    }
  }

  async attachVisibilities(resourceId: number, churchIds: number[]) {
    if (!churchIds || churchIds.length === 0) return
    const values: NewResourceVisibility[] = churchIds.map((cid) => ({ resourceId, churchId: cid }))
    await this.db.insert(resourceVisibilities).values(values)
  }

  async replaceVisibilities(resourceId: number, churchIds: number[]) {
    // delete existing
    await this.db.delete(resourceVisibilities).where(eq(resourceVisibilities.resourceId, resourceId))
    await this.attachVisibilities(resourceId, churchIds)
  }

  async getVisibleChurchIds(resourceId: number): Promise<number[]> {
    const rows = await this.db.select({ churchId: resourceVisibilities.churchId }).from(resourceVisibilities).where(eq(resourceVisibilities.resourceId, resourceId))
    return rows.map(r => Number(r.churchId))
  }
}

export const ResourceRepository = new ResourceRepositoryClass()
