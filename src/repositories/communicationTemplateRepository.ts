import {NewCommunicationTemplate, communicationTemplates, churches} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq} from "drizzle-orm";
import {createdAt, updatedAt} from "@/drizzle/schemaHelpers";

class CommunicationTemplateRepositoryClass extends BaseRepository<typeof communicationTemplates, NewCommunicationTemplate, any> {
  constructor() {
    super(communicationTemplates, communicationTemplates.id);
  }

  /**
   * Find communicationTemplate by name
   */
  async findByName(name: string) {
    return super.findBy(communicationTemplates.name, name, 1);
  }

  /**
   * Get all communicationTemplates with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact' | 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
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
        id: churches.id,
        name: churches.name,
        type: churches.type,
      },
      type: this.table.type,
      name: this.table.name,
      subject: this.table.subject,
      content: this.table.content,
      entityType: this.table.entityType,
      locale: this.table.locale,
      createdAt: this.table.createdAt,
      updatedAt: this.table.updatedAt,

    })
      .from(this.table)
      .leftJoin(churches, eq(this.table.churchId, churches.id))

    if (criteria.where) {
      query = query.where(criteria.where) as any;
    }

    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = query.orderBy(...criteria.orderBy) as any;
    }

    const finalQuery = query.limit(criteria.limit).offset(criteria.offset);
    const data = await finalQuery;
    const total = await getTotalCount(db, this.table, criteria.where);

    return {
      data,
      total,
      page,
      perPage
    }
  }
}

export const CommunicationTemplateRepository = new CommunicationTemplateRepositoryClass();
