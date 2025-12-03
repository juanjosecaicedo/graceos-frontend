/**
 * Invoice Rules Engine
 * Evaluates and applies dynamic billing rules
 */

import {
  InvoiceRule,
  RuleCondition,
  RuleAction,
  RuleContext,
  RuleEvaluationResult,
  RuleEngineResult,
  RuleOperator,
  InvoiceData,
  InvoiceItemData,
} from "../types/rules.types";

export class RulesEngineService {
  /**
   * Evaluate all rules for a given context
   */
  async evaluateRules(
    rules: InvoiceRule[],
    context: RuleContext
  ): Promise<RuleEngineResult> {
    const evaluations: RuleEvaluationResult[] = [];
    const errors: string[] = [];

    let modifiedInvoice = { ...context.invoice };
    let modifiedItems = [...context.items];

    // Sort rules by priority (lower number = higher priority)
    const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

    for (const rule of sortedRules) {
      if (!rule.active) {
        continue;
      }

      try {
        const evaluation = await this.evaluateRule(rule, {
          ...context,
          invoice: modifiedInvoice,
          items: modifiedItems,
        });

        evaluations.push(evaluation);

        if (evaluation.matched) {
          // Apply actions to modify invoice and items
          const result = this.applyActions(
            evaluation.appliedActions,
            modifiedInvoice,
            modifiedItems,
            context
          );

          modifiedInvoice = result.invoice;
          modifiedItems = result.items;
        }
      } catch (error) {
        const errorMsg = `Error evaluating rule "${rule.name}": ${error instanceof Error ? error.message : "Unknown error"
          }`;
        errors.push(errorMsg);
        console.error(errorMsg, error);
      }
    }

    return {
      success: errors.length === 0,
      evaluations,
      modifiedInvoice,
      modifiedItems,
      errors,
    };
  }

  /**
   * Evaluate a single rule
   */
  private async evaluateRule(
    rule: InvoiceRule,
    context: RuleContext
  ): Promise<RuleEvaluationResult> {
    const errors: string[] = [];

    try {
      // Evaluate all conditions
      const matched = this.evaluateConditions(rule.conditions, context);

      return {
        matched,
        rule,
        appliedActions: matched ? rule.actions : [],
        errors: errors.length > 0 ? errors : undefined,
      };
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Unknown error");
      return {
        matched: false,
        rule,
        appliedActions: [],
        errors,
      };
    }
  }

  /**
   * Evaluate conditions with AND/OR logic
   */
  private evaluateConditions(
    conditions: RuleCondition[],
    context: RuleContext
  ): boolean {
    if (conditions.length === 0) {
      return true;
    }

    let result = true;
    let currentLogic: "AND" | "OR" = "AND";

    for (let i = 0; i < conditions.length; i++) {
      const condition = conditions[i];
      const conditionResult = this.evaluateCondition(condition, context);

      if (i === 0) {
        result = conditionResult;
      } else {
        if (currentLogic === "AND") {
          result = result && conditionResult;
        } else {
          result = result || conditionResult;
        }
      }

      // Set logic for next iteration
      currentLogic = condition.logicalOperator || "AND";
    }

    return result;
  }

  /**
   * Evaluate a single condition
   */
  private evaluateCondition(
    condition: RuleCondition,
    context: RuleContext
  ): boolean {
    const fieldValue = this.getFieldValue(condition.field, context);
    const targetValue = condition.value;

    switch (condition.operator) {
      case "equals":
        return fieldValue == targetValue;

      case "notEquals":
        return fieldValue != targetValue;

      case "contains":
        return String(fieldValue).includes(String(targetValue));

      case "notContains":
        return !String(fieldValue).includes(String(targetValue));

      case "greaterThan":
        return Number(fieldValue) > Number(targetValue);

      case "lessThan":
        return Number(fieldValue) < Number(targetValue);

      case "greaterThanOrEqual":
        return Number(fieldValue) >= Number(targetValue);

      case "lessThanOrEqual":
        return Number(fieldValue) <= Number(targetValue);

      case "in":
        return Array.isArray(targetValue) && targetValue.includes(fieldValue);

      case "notIn":
        return Array.isArray(targetValue) && !targetValue.includes(fieldValue);

      case "startsWith":
        return String(fieldValue).startsWith(String(targetValue));

      case "endsWith":
        return String(fieldValue).endsWith(String(targetValue));

      case "isEmpty":
        return !fieldValue || fieldValue === "" || (Array.isArray(fieldValue) && fieldValue.length === 0);

      case "isNotEmpty":
        return !!fieldValue && fieldValue !== "" && (!Array.isArray(fieldValue) || fieldValue.length > 0);

      default:
        console.warn(`Unknown operator: ${condition.operator}`);
        return false;
    }
  }

  /**
   * Get field value from context using dot notation
   */
  private getFieldValue(field: string, context: RuleContext): any {
    const parts = field.split(".");
    let value: any = context;

    for (const part of parts) {
      if (value === undefined || value === null) {
        return undefined;
      }
      value = value[part];
    }

    return value;
  }

  /**
   * Apply actions to invoice and items
   */
  private applyActions(
    actions: RuleAction[],
    invoice: Partial<InvoiceData>,
    items: Partial<InvoiceItemData>[],
    context: RuleContext
  ): { invoice: Partial<InvoiceData>; items: Partial<InvoiceItemData>[] } {
    let modifiedInvoice = { ...invoice };
    let modifiedItems = [...items];

    for (const action of actions) {
      try {
        switch (action.type) {
          case "setField":
            if (action.field) {
              this.setFieldValue(modifiedInvoice, action.field, action.value);
            }
            break;

          case "calculateTax":
            modifiedItems = this.calculateTaxForItems(modifiedItems, action.value);
            break;

          case "applyDiscount":
            modifiedItems = this.applyDiscountToItems(modifiedItems, action.value);
            break;

          case "setCustomer":
            if (action.value && typeof action.value === "object") {
              modifiedInvoice.customerName = action.value.name;
              modifiedInvoice.customerIdentification = action.value.identification;
              modifiedInvoice.customerEmail = action.value.email;
            }
            break;

          case "addItem":
            if (action.value && typeof action.value === "object") {
              modifiedItems.push(action.value as Partial<InvoiceItemData>);
            }
            break;

          case "addNote":
            if (action.value) {
              const currentNotes = modifiedInvoice.notes || "";
              modifiedInvoice.notes = currentNotes
                ? `${currentNotes}\n${action.value}`
                : action.value;
            }
            break;

          default:
            console.warn(`Unknown action type: ${action.type}`);
        }
      } catch (error) {
        console.error(`Error applying action ${action.type}:`, error);
      }
    }

    return {
      invoice: modifiedInvoice,
      items: modifiedItems,
    };
  }

  /**
   * Set field value using dot notation
   */
  private setFieldValue(obj: any, field: string, value: any): void {
    const parts = field.split(".");
    let current = obj;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!(part in current)) {
        current[part] = {};
      }
      current = current[part];
    }

    current[parts[parts.length - 1]] = value;
  }

  /**
   * Calculate tax for all items
   */
  private calculateTaxForItems(
    items: Partial<InvoiceItemData>[],
    taxRate: number
  ): Partial<InvoiceItemData>[] {
    return items.map(item => {
      const subtotal = item.subtotal || 0;
      const taxAmount = subtotal * (taxRate / 100);
      const total = subtotal + taxAmount;

      return {
        ...item,
        taxRate,
        taxAmount,
        total,
      };
    });
  }

  /**
   * Apply discount to all items
   */
  private applyDiscountToItems(
    items: Partial<InvoiceItemData>[],
    discountRate: number
  ): Partial<InvoiceItemData>[] {
    return items.map(item => {
      const originalPrice = item.unitPrice || 0;
      const discountAmount = originalPrice * (discountRate / 100);
      const unitPrice = originalPrice - discountAmount;
      const quantity = item.quantity || 1;
      const subtotal = unitPrice * quantity;

      return {
        ...item,
        originalPrice,
        discountRate,
        discountAmount,
        unitPrice,
        subtotal,
      };
    });
  }

  /**
   * Validate rule configuration
   */
  validateRule(rule: InvoiceRule): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!rule.name || rule.name.trim() === "") {
      errors.push("Rule name is required");
    }

    if (!rule.conditions || rule.conditions.length === 0) {
      errors.push("At least one condition is required");
    }

    if (!rule.actions || rule.actions.length === 0) {
      errors.push("At least one action is required");
    }

    // Validate conditions
    rule.conditions?.forEach((condition, index) => {
      if (!condition.field) {
        errors.push(`Condition ${index + 1}: Field is required`);
      }
      if (!condition.operator) {
        errors.push(`Condition ${index + 1}: Operator is required`);
      }
    });

    // Validate actions
    rule.actions?.forEach((action, index) => {
      if (!action.type) {
        errors.push(`Action ${index + 1}: Type is required`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

// Export singleton instance
export const rulesEngine = new RulesEngineService();
