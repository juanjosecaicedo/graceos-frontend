import {and, eq, inArray, DrizzleError, sql} from 'drizzle-orm';
import {MySqlTable} from 'drizzle-orm/mysql-core';
import {db} from '@/drizzle/db';
import {SearchCriteriaBuilder, getTotalCount, PaginatedResponse, SortOptions} from '@/lib/searchCriteriaBuilder';
import {AnyMySql2Connection, MySql2Database} from "drizzle-orm/mysql2";
import * as schema from "@/drizzle/schema";

export type MetaConfig = {
  table: MySqlTable;
  ownerField: any; // e.g., schema.churchMeta.churchId
  nameField: any;  // e.g., schema.churchMeta.name
  valueField: any; // e.g., schema.churchMeta.value
  visibleField?: any; // e.g., schema.churchMeta.visible (boolean/int)
  idField?: any; // optional primary key of meta table
};

export type GetAllOptions = {
  includeMeta?: boolean;
  visibleMetaOnly?: boolean;
  metaAsObject?: boolean; // true = { key: value }, false = { key: { value, visible } }
};

export abstract class BaseRepository<TTable extends MySqlTable, TInsert, TSelect> {
  protected table: TTable;
  protected idField: any;
  protected metaConfig?: MetaConfig;
  public db: MySql2Database<typeof schema> & {
    $client: AnyMySql2Connection
  };

  protected churchIdField: any;

  constructor(table: TTable, idField: any, metaConfig?: MetaConfig) {
    this.table = table;
    this.idField = idField;
    this.metaConfig = metaConfig;
    this.db = db;
    
    // Auto-detect churchId field
    const columns = (table as any)[(table as any).Symbol ? (table as any).Symbol.for('drizzle:Columns') : '_columns'] || (table as any)._columns;
    if (columns) {
      this.churchIdField = Object.values(columns).find((col: any) => col.name === 'church_id' || col.name === 'churchId');
    }
  }

  public getChurchIdField() {
    return this.churchIdField;
  }

  /**
   * Generic getAll method with pagination, filtering, and sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: Record<string, any> = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' | 'notIn' |'isNull' | 'isNotNull' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ): Promise<PaginatedResponse<TSelect>> {
    const criteria = SearchCriteriaBuilder.create(
      {page, perPage},
      filters,
      filterConfig,
      sortOptions,
      sortConfig,
      defaultSort
    );

    // Build the query
    let query = db.select().from(this.table);

    const whereClause = criteria.where;
    if (whereClause !== undefined) {
      query = (query as any).where(whereClause) as any;
    }

    // Add ordering from criteria
    if (criteria.orderBy && criteria.orderBy.length > 0) {
      query = (query as any).orderBy(...criteria.orderBy) as any;
    }

    // Apply pagination
    const finalQuery = (query as any).limit(criteria.limit).offset(criteria.offset);

    const data = await (finalQuery as any) as TSelect[];

    // Get total count
    const total = whereClause !== undefined
      ? await getTotalCount(db, this.table, whereClause)
      : await getTotalCount(db, this.table);

    return {
      data,
      total,
      page,
      perPage
    };
  }

  /**
   * Create a new record
   */
  async create(data: TInsert): Promise<TInsert & { id: number } | DrizzleError> {
    const [insertedId] = await db.insert(this.table).values(data as any).$returningId();

    // @ts-ignore
    if (!insertedId || !insertedId.id) {
      throw new Error(`Error creating record in ${this.table}`);
    }

    // @ts-ignore
    return {...data, id: insertedId.id} as TInsert & { id: number };
  }

  /**
   * Get a record by ID
   */
  async getById(id: number): Promise<TSelect[]> {
    return db.select().from(this.table).where(eq(this.idField, id)).limit(1) as Promise<TSelect[]>;
  }

  /**
   * Update a record by ID
   */
  async update(id: number, data: Partial<TInsert>): Promise<any | DrizzleError> {
    await db.update(this.table).set(data as any).where(eq(this.idField, id));
    return await this.findBy(this.idField, id, 1);
  }

  /**
   * Delete a record by ID
   */
  async delete(id: number): Promise<any | DrizzleError> {
    return db.delete(this.table).where(eq(this.idField, id));
  }

  /**
   * Find records by a specific field
   */
  async findBy(field: any, value: any, limit = 1): Promise<TSelect[]> {
    return db.select().from(this.table).where(eq(field, value)).limit(limit) as Promise<TSelect[]>;
  }

  /**
   * Check if a record exists by ID
   */
  async exists(id: number): Promise<boolean> {
    try {
      const result = await this.getById(id);
      return result.length > 0;
    } catch {
      return false
    }
  }

  /**
   * Get total count of records
   */
  async count(): Promise<number> {
    return getTotalCount(db, this.table);
  }

  // ---------------- META SUPPORT ----------------
  /** Returns true if this repository was configured with a meta table */
  public hasMeta(): boolean {
    return !!this.metaConfig;
  }

  /** List all meta rows for an owner. Optionally filter by visibility. */
  public async listMeta(ownerId: number, opts?: { visibleOnly?: boolean }): Promise<Array<{ name: any; value: any; visible?: any }>> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig;

    const conditions: any[] = [eq(ownerField as any, ownerId as any)];
    if (opts?.visibleOnly && visibleField) {
      conditions.push(eq(visibleField as any, 1 as any));
    }
    const whereExp: any = conditions.length > 1 ? and(...conditions as any) : conditions[0];

    // @ts-ignore drizzle typing for dynamic table fields
    const rows = await db
      .select({ name: nameField, value: valueField, visible: visibleField ?? (1 as any) })
      .from(table)
      .where(whereExp as any);
    return rows as any;
  }

  /** Get a single meta value by name for an owner. */
  public async getMetaValue<T = any>(ownerId: number, name: string, defaultValue?: T): Promise<T | undefined> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField, valueField } = this.metaConfig;
    const rows = await db
      // @ts-ignore
      .select({ value: valueField })
      .from(table)
      .where(and(eq(ownerField, ownerId), eq(nameField, name)))
      .limit(1);
    if (rows.length === 0) return defaultValue;
    return (rows[0] as any).value as T;
  }

  /** Set or replace a single meta value for an owner (idempotent). */
  public async setMeta(ownerId: number, name: string, value: any, visible?: any): Promise<void> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig;

    // Use a transaction and raw parameterized SQL to avoid object-key mapping issues
    await db.transaction(async (tx) => {
      // Delete existing record for same owner+name, then insert a fresh one (works without unique constraints)
      // @ts-ignore
      await tx.delete(table).where(and(eq(ownerField, ownerId), eq(nameField, name)));

      const vis = visibleField !== undefined ? (visible === undefined ? 1 : visible) : undefined;

      if (visibleField !== undefined) {
        // @ts-ignore
        await tx.execute(
          sql`insert into ${table} (${ownerField}, ${nameField}, ${valueField}, ${visibleField}) values (${ownerId}, ${name}, ${value}, ${vis})`
        );
      } else {
        // @ts-ignore
        await tx.execute(
          sql`insert into ${table} (${ownerField}, ${nameField}, ${valueField}) values (${ownerId}, ${name}, ${value})`
        );
      }
    });
  }

  /**
   * Set many meta values.
   * mode: 'merge' (default) deletes same-name keys then inserts; 'replace' deletes all keys first.
   */
  public async setMetas(
    ownerId: number,
    metas: Array<{ name: string; value: any; visible?: any }>,
    opts?: { mode?: 'merge' | 'replace' }
  ): Promise<void> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig;
    const mode = opts?.mode ?? 'merge';

    if (metas.length === 0) return;

    await db.transaction(async (tx) => {
      if (mode === 'replace') {
        // @ts-ignore
        await tx.delete(table).where(eq(ownerField, ownerId));
      } else {
        // delete any existing rows for the same names
        const names = metas.map((m) => m.name);
        if (names.length > 0) {
          // @ts-ignore
          await tx.delete(table).where(and(eq(ownerField, ownerId), inArray(nameField, names)));
        }
      }

      // Build a single bulk insert with explicit columns to avoid default owner id
      const tuples = metas.map((m) => {
        const vis = visibleField !== undefined ? (m.visible === undefined ? 1 : m.visible) : undefined;
        if (visibleField !== undefined) {
          return sql`(${ownerId}, ${m.name}, ${m.value}, ${vis})`;
        }
        return sql`(${ownerId}, ${m.name}, ${m.value})`;
      });

      if (tuples.length === 0) return;

      if (visibleField !== undefined) {
        // @ts-ignore
        await tx.execute(
          sql`insert into ${table} (${ownerField}, ${nameField}, ${valueField}, ${visibleField}) values ${sql.join(tuples, sql`, `)}`
        );
      } else {
        // @ts-ignore
        await tx.execute(
          sql`insert into ${table} (${ownerField}, ${nameField}, ${valueField}) values ${sql.join(tuples, sql`, `)}`
        );
      }
    });
  }

  /** Delete meta for an owner. If name is provided, deletes only that key, otherwise all. */
  public async deleteMeta(ownerId: number, name?: string): Promise<void> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField } = this.metaConfig;

    const conditions: any[] = [eq(ownerField as any, ownerId as any)];
    if (name !== undefined) {
      conditions.push(eq(nameField as any, name as any));
    }
    const whereExp: any = conditions.length > 1 ? and(...conditions as any) : conditions[0];

    // @ts-ignore
    await db.delete(table).where(whereExp as any);
  }

  /**
   * Find owner ids by a meta key/value pair. Optionally respects visible flag if configured.
   */
  public async findOwnerIdsByMeta(name: string, value: any, opts?: { visibleOnly?: boolean }): Promise<number[]> {
    if (!this.metaConfig) throw new Error('Meta not configured for this repository');
    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig;

    let whereExp: any = and(eq(nameField, name), eq(valueField, value));
    if (opts?.visibleOnly && visibleField) {
      whereExp = and(whereExp, eq(visibleField as any, 1 as any));
    }

    // @ts-ignore
    const rows = await db.select({ ownerId: ownerField }).from(table).where(whereExp);
    return rows.map((r: any) => Number(r.ownerId)).filter((n) => !Number.isNaN(n));
  }

  /**
   * Convenience: find main table rows whose id is in owner ids returned by findOwnerIdsByMeta.
   */
  public async findByMeta(name: string, value: any, opts?: { visibleOnly?: boolean }): Promise<TSelect[]> {
    const ids = await this.findOwnerIdsByMeta(name, value, opts);
    if (ids.length === 0) return [] as any;
    // @ts-ignore
    return db.select().from(this.table).where(inArray(this.idField, ids)) as Promise<TSelect[]>;
  }

  protected async enrichWithMeta<T extends Record<string, any>>(
    records: T[],
    options?: GetAllOptions
  ): Promise<(T & { meta?: Record<string, any> })[]> {
    if (!this.hasMeta() || records.length === 0) {
      return records;
    }

    // Verificar que los registros tengan campo id
    const ids = records
      .map(r => r[this.idField.name] || r.id)
      .filter(id => id !== undefined && id !== null);

    if (ids.length === 0) {
      return records;
    }

    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig!;
    const visibleOnly = options?.visibleMetaOnly ?? false;
    const asObject = options?.metaAsObject ?? false;

    // Construir condiciones
    const conditions: any[] = [inArray(ownerField, ids as any)];
    if (visibleOnly && visibleField) {
      conditions.push(eq(visibleField, 1));
    }
    const whereExp = conditions.length > 1 ? and(...conditions) : conditions[0];

    // Una sola query para todos los metadatos
    const allMeta = await db
      .select({
        ownerId: ownerField,
        name: nameField,
        value: valueField,
        visible: visibleField ?? sql`1`
      })
      .from(table)
      .where(whereExp);

    // Agrupar metadatos por ownerId
    const metaByOwner = this.groupMetaByOwner(allMeta, asObject);

    // Combinar datos con metadatos
    return records.map(record => {
      const recordId = record[this.idField.name] || record.id;
      return {
        ...record,
        meta: metaByOwner[recordId] || {}
      };
    });
  }

  private groupMetaByOwner(
    metaRecords: any[],
    asObject: boolean
  ): Record<number, Record<string, any>> {
    return metaRecords.reduce((acc, meta) => {
      const ownerId = meta.ownerId;
      if (!acc[ownerId]) {
        acc[ownerId] = {};
      }

      // Formato simple: { key: value }
      if (asObject) {
        acc[ownerId][meta.name] = meta.value;
      }
      // Formato completo: { key: { value, visible } }
      else {
        acc[ownerId][meta.name] = {
          value: meta.value,
          visible: meta.visible
        };
      }

      return acc;
    }, {} as Record<number, Record<string, any>>);
  }


  public async enrichWithVisibleMeta<T extends { id: number }>(
    records: T[]
  ): Promise<(T & { meta?: Record<string, any> })[]> {
    if (!this.hasMeta() || records.length === 0) {
      return records;
    }

    const ids = records.map(r => r.id);
    const { table, ownerField, nameField, valueField, visibleField } = this.metaConfig!;

    const allMeta = await db
      .select({
        ownerId: ownerField,
        name: nameField,
        value: valueField
      })
      .from(table)
      .where(
        and(
          inArray(ownerField, ids as any),
          visibleField ? eq(visibleField, 1) : sql`1=1`
        )
      );

    const metaByOwner = allMeta.reduce((acc, meta: any) => {
      const ownerId = meta.ownerId;
      if (!acc[ownerId]) {
        acc[ownerId] = {};
      }
      acc[ownerId][meta.name] = meta.value;
      return acc;
    }, {} as Record<number, Record<string, any>>);

    return records.map(record => ({
      ...record,
      meta: metaByOwner[record.id] || {}
    }));
  }
}
