import {NewInventory, inventory,  members} from "@/drizzle/schema";
import {BaseRepository} from "@/repositories/baseRepository";
import {getTotalCount, SearchCriteriaBuilder, SortOptions} from "@/lib/searchCriteriaBuilder";
import {db} from "@/drizzle/db";
import {eq, inArray, sql} from "drizzle-orm";

class InventoryRepositoryClass extends BaseRepository<typeof inventory, NewInventory, any> {
  constructor() {
    super(inventory, inventory.id);
  }

  /**
   * Find inventory by name
   */
  async findByName(name: string) {
    return super.findBy(inventory.name, name, 1);
  }

  /**
   * Get all inventories with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: {field: inventory.name, type: 'search' as const},
      name: {field: inventory.name, type: 'exact' as const},
      category: {field: inventory.category, type: 'exact' as const},
      location: {field: inventory.location, type: 'exact' as const},
      condition: {field: inventory.condition, type: 'exact' as const},
    };

    const sortConfig = {
      name: inventory.name,
      createdAt: inventory.createdAt,
      updatedAt: inventory.updatedAt
    };

    const defaultSort = {field: inventory.createdAt, direction: 'desc' as const};

    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    let query = db.select({
      id: inventory.id,
      name: inventory.name,
      description: inventory.description,
      code: inventory.code,
      category: inventory.category,
      condition: inventory.condition,
      location: inventory.location,
      acquisitionValue: inventory.acquisitionValue,
      acquisitionDate: sql`DATE_FORMAT(${inventory.acquisitionDate}, '%Y/%m/%d')`.as("acquisitionDate"),
      responsibleId: inventory.responsibleId,
      notes: inventory.notes,
      quantity: inventory.quantity,
      total: sql`${inventory.quantity} * ${inventory.acquisitionValue}`.as("totalValue"),
      responsible: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as("responsible"),
      createdAt: sql`DATE_FORMAT(${inventory.createdAt}, '%d/%m/%Y %H:%I:%S %p')`.as("createdAt"),
      updatedAt: sql`DATE_FORMAT(${inventory.updatedAt}, '%d/%m/%Y %H:%I:%S %p')`.as("updatedAt"),
    })
      .from(this.table)
      .leftJoin(members, eq(this.table.responsibleId, members.id));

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

  async getTotalAssets(){
    const result = await db.select({count: sql<number>`count(*)`}).from(this.table)
    return result[0].count || 0;
  }

  async getTotalValue() {
    const result = await db.select({
      total: sql<number>`SUM(${inventory.quantity} * ${inventory.acquisitionValue})`,
    }).from(inventory);
    return result[0].total || 0;
  }

  async getGoodConditionCount(){
   const result = await db
      .select({count: sql<number>`count(*)`})
      .from(inventory)
      .where(eq(inventory.condition, "bueno"));

    return result[0].count || 0;
  }

  async getNeedsAttentionCount(){
    const result = await db
      .select({count: sql<number>`count(*)`})
      .from(inventory)
      .where(inArray(inventory.condition, ["dañado", "fuera_servicio"]));
    return result[0].count || 0;
  }

}

export const InventoryRepository = new InventoryRepositoryClass();
