/**
 * Pre-defined Rule Templates
 * Common billing rules that users can quickly apply
 */

import { RuleTemplate } from "../types/rules.types";

export const ruleTemplates: RuleTemplate[] = [
  {
    id: "expense-to-invoice-basic",
    name: "Convertir Gasto a Factura Básica",
    description: "Convierte automáticamente un gasto en una factura con información básica",
    category: "expense-mapping",
    conditions: [
      {
        field: "sourceType",
        operator: "equals",
        value: "expense",
      },
    ],
    actions: [
      {
        type: "setField",
        field: "status",
        value: "draft",
      },
    ],
    configurable: [],
  },

  {
    id: "apply-iva-19",
    name: "Aplicar IVA 19%",
    description: "Aplica automáticamente IVA del 19% a todos los items",
    category: "tax-calculation",
    conditions: [
      {
        field: "invoice.totalAmount",
        operator: "greaterThan",
        value: 0,
      },
    ],
    actions: [
      {
        type: "calculateTax",
        value: 19,
      },
    ],
    configurable: [
      {
        field: "value",
        label: "Porcentaje de IVA",
        type: "number",
      },
    ],
  },

  {
    id: "expense-category-customer",
    name: "Asignar Cliente por Categoría de Gasto",
    description: "Asigna automáticamente un cliente basado en la categoría del gasto",
    category: "customer-assignment",
    conditions: [
      {
        field: "sourceType",
        operator: "equals",
        value: "expense",
      },
      {
        field: "sourceData.categoryId",
        operator: "equals",
        value: 1, // Configurable
        logicalOperator: "AND",
      },
    ],
    actions: [
      {
        type: "setCustomer",
        value: {
          name: "Cliente Predeterminado",
          identification: "900000000",
          email: "cliente@ejemplo.com",
        },
      },
    ],
    configurable: [
      {
        field: "conditions[1].value",
        label: "ID de Categoría",
        type: "number",
      },
      {
        field: "actions[0].value.name",
        label: "Nombre del Cliente",
        type: "text",
      },
      {
        field: "actions[0].value.identification",
        label: "Identificación del Cliente",
        type: "text",
      },
      {
        field: "actions[0].value.email",
        label: "Email del Cliente",
        type: "text",
      },
    ],
  },

  {
    id: "apply-discount-bulk",
    name: "Aplicar Descuento en Masa",
    description: "Aplica un descuento porcentual a todos los items de la factura",
    category: "pricing",
    conditions: [
      {
        field: "invoice.totalAmount",
        operator: "greaterThan",
        value: 1000000, // Configurable
      },
    ],
    actions: [
      {
        type: "applyDiscount",
        value: 10, // 10% discount
      },
    ],
    configurable: [
      {
        field: "conditions[0].value",
        label: "Monto Mínimo",
        type: "number",
      },
      {
        field: "actions[0].value",
        label: "Porcentaje de Descuento",
        type: "number",
      },
    ],
  },

  {
    id: "add-service-note",
    name: "Agregar Nota de Servicio",
    description: "Agrega automáticamente una nota específica a facturas de servicios",
    category: "automation",
    conditions: [
      {
        field: "sourceType",
        operator: "equals",
        value: "expense",
      },
    ],
    actions: [
      {
        type: "addNote",
        value: "Gracias por su preferencia. Esta factura corresponde a servicios prestados.",
      },
    ],
    configurable: [
      {
        field: "actions[0].value",
        label: "Texto de la Nota",
        type: "text",
      },
    ],
  },

  {
    id: "set-payment-terms-30",
    name: "Plazo de Pago 30 Días",
    description: "Establece automáticamente un plazo de pago de 30 días",
    category: "automation",
    conditions: [
      {
        field: "invoice.totalAmount",
        operator: "greaterThan",
        value: 0,
      },
    ],
    actions: [
      {
        type: "setField",
        field: "dueDate",
        value: "{{issueDate + 30 days}}", // This would need special handling
      },
    ],
    configurable: [
      {
        field: "actions[0].value",
        label: "Días de Plazo",
        type: "number",
      },
    ],
  },
];

/**
 * Get template by ID
 */
export function getTemplateById(id: string): RuleTemplate | undefined {
  return ruleTemplates.find(template => template.id === id);
}

/**
 * Get templates by category
 */
export function getTemplatesByCategory(category: string): RuleTemplate[] {
  return ruleTemplates.filter(template => template.category === category);
}

/**
 * Get all template categories
 */
export function getTemplateCategories(): string[] {
  const categories = new Set(ruleTemplates.map(t => t.category));
  return Array.from(categories);
}
