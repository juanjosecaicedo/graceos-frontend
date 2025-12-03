/**
 * Invoice Rules Repository
 * Handles database operations for invoice rules
 */

import { db } from "@/drizzle/db";
import { invoiceRules, NewInvoiceRule, InvoiceRules } from "../db-schema/invoiceRules";
import { eq, and, desc } from "drizzle-orm";
import { InvoiceRule } from "../types/rules.types";

export class InvoiceRulesRepository {
  /**
   * Create a new invoice rule
   */
  static async create(data: NewInvoiceRule): Promise<InvoiceRules | null> {
    const [rule] = await db.insert(invoiceRules).values(data).$returningId();
    return await this.findById(rule.id);
  }

  /**
   * Find rule by ID
   */
  static async findById(id: number): Promise<InvoiceRules | null> {
    const [rule] = await db.select().from(invoiceRules).where(eq(invoiceRules.id, id));
    return rule || null;
  }

  /**
   * Find all rules for a church
   */
  static async findByChurchId(churchId: number): Promise<InvoiceRules[]> {
    return await db
      .select()
      .from(invoiceRules)
      .where(eq(invoiceRules.churchId, churchId))
      .orderBy(invoiceRules.priority);
  }

  /**
   * Find active rules for a church, ordered by priority
   */
  static async findActiveRules(churchId: number): Promise<InvoiceRule[]> {
    const rules = await db
      .select()
      .from(invoiceRules)
      .where(and(
        eq(invoiceRules.churchId, churchId),
        eq(invoiceRules.active, true)
      ))
      .orderBy(invoiceRules.priority);

    // Parse JSON strings to objects
    return rules.map(rule => this.parseRule(rule));
  }

  /**
   * Find all rules (for admin)
   */
  static async findAll(): Promise<InvoiceRules[]> {
    return await db.select().from(invoiceRules).orderBy(invoiceRules.priority);
  }

  /**
   * Update a rule
   */
  static async update(id: number, data: Partial<NewInvoiceRule>): Promise<InvoiceRules> {
    await db.update(invoiceRules).set(data).where(eq(invoiceRules.id, id));
    return (await this.findById(id))!;
  }


  /**
   * Toggle rule active status
   */
  static async toggleActive(id: number): Promise<InvoiceRules> {
    const rule = await this.findById(id);
    if (!rule) throw new Error("Rule not found");

    return await this.update(id, { active: !rule.active });
  }

  /**
   * Update rule priority
   */
  static async updatePriority(id: number, priority: number): Promise<InvoiceRules> {
    return await this.update(id, { priority });
  }

  /**
   * Parse database rule to InvoiceRule type
   */
  private static parseRule(dbRule: InvoiceRules): InvoiceRule {
    return {
      id: dbRule.id,
      churchId: dbRule.churchId || undefined,
      name: dbRule.name,
      description: dbRule.description || undefined,
      conditions: JSON.parse(dbRule.conditions),
      actions: JSON.parse(dbRule.actions),
      priority: dbRule.priority,
      active: dbRule.active,
      createdAt: dbRule.createdAt,
      updatedAt: dbRule.updatedAt,
    };
  }

  /**
   * Serialize InvoiceRule to database format
   */
  static serializeRule(rule: Partial<InvoiceRule>): Partial<NewInvoiceRule> {
    return {
      churchId: rule.churchId,
      name: rule.name,
      description: rule.description,
      conditions: rule.conditions ? JSON.stringify(rule.conditions) : undefined,
      actions: rule.actions ? JSON.stringify(rule.actions) : undefined,
      priority: rule.priority,
      active: rule.active,
    };
  }
}
