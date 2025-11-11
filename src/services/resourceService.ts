import { BaseService } from "@/services/baseService"
import { resources } from "@/drizzle/schema/resources"
import { ResourceRepository } from "@/repositories/resourceRepository"
import { NextRequest } from "next/server"
import { z } from "zod"
import { inArray } from "drizzle-orm"

export type CreateResourceInput = {
  title: string
  description: string
  type: "document" | "video" | "audio" | "image"
  category: string
  tags?: string
  fileUrl?: string
  allowedChurchIds?: number[]
  allChurches?: boolean
}

class ResourceServiceClass extends BaseService<typeof ResourceRepository, any, any> {
  constructor() {
    super(ResourceRepository as any)
  }

  protected getFilterConfig() {
    return {
      title: { field: resources.title, type: 'search' as const },
      description: { field: resources.description, type: 'search' as const },
      type: { field: resources.type, type: 'exact' as const },
      category: { field: resources.category, type: 'exact' as const },
    }
  }

  protected getSortConfig() {
    return {
      createdAt: resources.createdAt,
      updatedAt: resources.updatedAt,
      title: resources.title,
    }
  }

  protected getDefaultSort() {
    return { field: resources.createdAt, direction: 'desc' as const }
  }

  public async index(page: number, perPage: number, filters: Record<string, any> = {}) {
    // this.repository has a custom paginated finder honoring visibility
    return (this.repository as any).getAllPaginated(page, perPage, filters)
  }

  protected async beforeCreate(data: any, ctx?: { request?: NextRequest, userId?: number }) {
    const toCreate = { ...data }

    // Normalize tags into array and store as JSON in repository
    if (typeof toCreate.tags === 'string') {
      const arr = toCreate.tags.split(',').map((t: string) => t.trim()).filter((t: string) => !!t)
      toCreate.tags = arr
    }

    // AuthorName could be resolved from auth in the future
    return toCreate
  }

  protected async afterCreate(result: any, ctx?: { request?: NextRequest, userId?: number }) {
    // handle visibilities
    const payload: any = (ctx as any)?.payload
    if (payload) {
      const { allowedChurchIds, allChurches } = payload
      let churchIds: number[] = Array.isArray(allowedChurchIds) ? allowedChurchIds : []

      const ch = require("@/modules/churches/db-schema/churches").churches

      if (allChurches) {
        // attach to all churches in DB
        const rows = await (this.repository as any).db.select({ id: ch.id }).from(ch)
        churchIds = rows.map((r: any) => Number(r.id))
      } else if (churchIds.length > 0) {
        // validate that provided church IDs exist
        const rows = await (this.repository as any).db.select({ id: ch.id }).from(ch).where(inArray(ch.id, churchIds))
        const existing = new Set(rows.map((r: any) => Number(r.id)))
        const invalid = churchIds.filter((id) => !existing.has(Number(id)))
        if (invalid.length > 0) {
          throw new Error("Las iglesias seleccionadas no existen en el sistema")
        }
      }

      if (churchIds.length > 0) {
        await (this.repository as any).attachVisibilities(result.id, churchIds)
      }
    }
    return result
  }

  protected async beforeUpdate(id: number, data: any, ctx?: { request?: NextRequest, userId?: number }) {
    const toUpdate = { ...data }
    if (typeof toUpdate.tags === 'string') {
      const arr = toUpdate.tags.split(',').map((t: string) => t.trim()).filter((t: string) => !!t)
      toUpdate.tags = arr
    }
    return toUpdate
  }

  protected async afterUpdate(id: number, result: any, ctx?: { request?: NextRequest, userId?: number }) {
    const payload: any = (ctx as any)?.payload
    if (payload) {
      const { allowedChurchIds, allChurches } = payload
      let churchIds: number[] = Array.isArray(allowedChurchIds) ? allowedChurchIds : []

      const ch = require("@/modules/churches/db-schema/churches").churches

      if (allChurches) {
        const rows = await (this.repository as any).db.select({ id: ch.id }).from(ch)
        churchIds = rows.map((r: any) => Number(r.id))
      } else if (churchIds.length > 0) {
        // validate church IDs exist
        const rows = await (this.repository as any).db.select({ id: ch.id }).from(ch).where(inArray(ch.id, churchIds))
        const existing = new Set(rows.map((r: any) => Number(r.id)))
        const invalid = churchIds.filter((cid) => !existing.has(Number(cid)))
        if (invalid.length > 0) {
          throw new Error("Las iglesias seleccionadas no existen en el sistema")
        }
      }

      await (this.repository as any).replaceVisibilities(id, churchIds)
    }
    return result
  }

  public async withVisibilityScope(request: NextRequest, filters: Record<string, any> = {}) {
    const { user } = await this.withChurchScope(request, filters)
    const scoped = { ...filters }
    // Non-global users can only see resources visible to their church
    if (!user.isGlobal) {
      scoped.visibleChurchIds = [user.churchId]
    } else if (filters.churchId) {
      scoped.visibleChurchIds = [Number(filters.churchId)]
    }
    return { filters: scoped, user }
  }
}

export const ResourceService = new ResourceServiceClass()
