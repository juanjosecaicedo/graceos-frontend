/**
 * Invoice Items Repository
 * Handles database operations for invoice items
 */

import { db } from "@/drizzle/db";
import { invoiceItems, NewInvoiceItem, InvoiceItems } from "../db-schema/invoiceItems";
import { eq, and, inArray, isNotNull } from "drizzle-orm";

export class InvoiceItemsRepository {
  /**
   * Create a new invoice item
   */
  static async create(data: NewInvoiceItem): Promise<InvoiceItems> {
    const [item] = await db.insert(invoiceItems).values(data).$returningId();
    return await this.findById(item.id);
  }

  /**
   * Create multiple invoice items
   */
  static async createMany(items: NewInvoiceItem[]): Promise<InvoiceItems[]> {
    if (items.length === 0) return [];

    const result = await db.insert(invoiceItems).values(items).$returningId();
    const ids = result.map(r => r.id);
    return await this.findByIds(ids);
  }

  /**
   * Find invoice item by ID
   */
  static async findById(id: number): Promise<InvoiceItems> {
    const [item] = await db.select().from(invoiceItems).where(eq(invoiceItems.id, id));
    return item;
  }

  /**
   * Find multiple items by IDs
   */
  static async findByIds(ids: number[]): Promise<InvoiceItems[]> {
    if (ids.length === 0) return [];
    return await db.select().from(invoiceItems).where(inArray(invoiceItems.id, ids));
  }

  /**
   * Find all items for an invoice
   */
  static async findByInvoiceId(invoiceId: number): Promise<InvoiceItems[]> {
    return await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, invoiceId));
  }

  /**
   * Update an invoice item
   */
  static async update(id: number, data: Partial<NewInvoiceItem>): Promise<InvoiceItems> {
    await db.update(invoiceItems).set(data).where(eq(invoiceItems.id, id));
    return await this.findById(id);
  }

  /**
   * Delete an invoice item
   */
  static async delete(id: number): Promise<boolean> {
    const result = await db.delete(invoiceItems).where(eq(invoiceItems.id, id));
    return result.length > 0;
  }

  /**
   * Delete all items for an invoice
   */
  static async deleteByInvoiceId(invoiceId: number): Promise<boolean> {
    const result = await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, invoiceId));
    return result.length > 0;
  }

  /**
   * Get all source IDs that have been invoiced for a given source type
   */
  static async getInvoicedSourceIds(sourceType: 'expense' | 'income'): Promise<number[]> {
    const results = await db
      .select({ sourceId: invoiceItems.sourceId })
      .from(invoiceItems)
      .where(
        and(
          eq(invoiceItems.sourceType, sourceType),
          isNotNull(invoiceItems.sourceId)
        )
      );
    return results.map(r => r.sourceId!);
  }

  /**
   * Calculate totals for an invoice
   */
  static async calculateTotals(invoiceId: number): Promise<{
    subtotal: number;
    taxAmount: number;
    total: number;
  }> {
    const items = await this.findByInvoiceId(invoiceId);

    let subtotal = 0;
    let taxAmount = 0;
    let total = 0;

    for (const item of items) {
      subtotal += Number(item.subtotal) || 0;
      taxAmount += Number(item.taxAmount) || 0;
      total += Number(item.total) || 0;
    }

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      total: Math.round(total * 100) / 100,
    };
  }
}
