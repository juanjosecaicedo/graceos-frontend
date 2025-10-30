// src/services/templateProcessor.ts

import { TEMPLATE_ENTITIES, EntityType } from '@/lib/templateEntities';

interface ProcessedTemplate {
  subject?: string;
  content: string;
  missingVariables: string[];
}

class TemplateProcessorClass {


  /**
   * Gets the variables available for an entity type dynamically
   */
  getAvailableVariables(entityType: string): string[] {
    const entity = TEMPLATE_ENTITIES[entityType as EntityType];

    if (!entity) {
      console.warn(`Entity type '${entityType}' not registered`);
      return [];
    }

    // Si tiene customVariables, usa esos nombres
    if (entity.customVariables) {
      return Object.values(entity.customVariables);
    }

    // Si no, usa los nombres de las columnas directamente
    return entity.columns;
  }

  /**
   * Gets a mapping of custom variables to column names
   * @param entityType The entity type to get the mapping for
   * @returns A mapping of custom variable names to column names
   * @example
   * getVariableMapping('user') // { firstName: 'firstName', lastName: 'lastName' }
   * getVariableMapping('order') // { customerName: 'customerName', total: 'total' }
   * getVariableMapping('product') // { name: 'name', price: 'price' }
   */
  private getVariableMapping(entityType: string): Record<string, string> {
    const entity = TEMPLATE_ENTITIES[entityType as EntityType];

    if (!entity?.customVariables) {
      return {};
    }

    // Invierte el mapeo: { nombre: 'firstName', apellido: 'lastName' }
    return Object.entries(entity.customVariables).reduce(
      (acc, [col, varName]) => ({ ...acc, [varName]: col }),
      {}
    );
  }

  /**
   * Processes a template by replacing variables with real data
   * @param template The template to process
   * @param data The data to use for replacement
   * @returns The processed template with replaced variables
   * @example
   * const template = {
   *   subject: 'Hello, {{user.firstName}}!',
   *   content: 'Your order has been placed. Total: {{order.total}}'
   * };
   * const data = {
   *   user: { firstName: 'John', lastName: 'Doe' },
   }
   */
  process(
    template: { subject?: string; content: string; entityType?: string },
    data: Record<string, any>
  ): ProcessedTemplate {
    const missingVariables: string[] = [];

    // Normaliza los datos si hay customVariables
    const normalizedData = this.normalizeData(data, template.entityType);

    const processedContent = this.replaceVariables(
      template.content,
      normalizedData,
      missingVariables
    );

    const processedSubject = template.subject
      ? this.replaceVariables(template.subject, normalizedData, missingVariables)
      : undefined;

    return {
      subject: processedSubject,
      content: processedContent,
      missingVariables: [...new Set(missingVariables)],
    };
  }

  /**
   * Normalizes data to match custom variables
   * @param data The data to normalize
   * @param entityType The entity type to get the mapping for
   * @returns The normalized data
   * @example
   * const data = {
   *   firstName: 'John',
   *   lastName: 'Doe'
   * };
   * const normalizedData = normalizeData(data, 'user');
   * // { firstName: 'John', lastName: 'Doe' }
   */
  private normalizeData(
    data: Record<string, any>,
    entityType?: string
  ): Record<string, any> {
    if (!entityType) return data;

    const entity = TEMPLATE_ENTITIES[entityType as EntityType];
    if (!entity?.customVariables) return data;

    const normalized: Record<string, any> = { ...data };

    // Mapea las columnas a sus nombres custom
    Object.entries(entity.customVariables).forEach(([col, varName]) => {
      if (data[col] !== undefined) {
        normalized[varName] = data[col];
      }
    });

    return normalized;
  }

  /**
   * Replace variables in a text with the format {{variable}}
   * @param text The text to replace variables in
   * @param data The data to use for replacement
   * @param missingVariables An array to store missing variables
   * @returns The text with replaced variables
   * @example
   * const text = 'Hello, {{user.firstName}}!';
   * const data = {
   *   user: { firstName: 'John' }
   * };
   * const missingVariables = [];
   */
  private replaceVariables(
    text: string,
    data: Record<string, any>,
    missingVariables: string[]
  ): string {
    return text.replace(/\{\{(\w+(?:\.\w+)*)\}\}/g, (match, variable) => {
      const value = this.getNestedValue(data, variable);

      if (value === undefined || value === null) {
        missingVariables.push(variable);
        return match;
      }

      return String(value);
    });
  }

  /**
   * Gets nested values (e.g. user.name, order.customer.email)
   * @param obj The object to get the value from
   * @param path The path to the value (e.g. user.name)
   * @returns The value at the specified path
   * @example
   * const obj = {
   *   user: { name: 'John' },
   *   order: { customer: { email: '' } }
   * };
   * const value = getNestedValue(obj, 'user.name');
   * // 'John'
   */
  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Validates that a template does not use variables not available for its entityType
   * @param template The template to validate
   * @returns An object with isValid, invalidVariables, and availableVariables
   * @example
   * const template = {
   *   content: 'Hello, {{user.firstName}}!',
   *   subject: 'Welcome to our site',
   *   entityType: 'user'
   * };
   * const result = validateTemplate(template);
   * // { isValid: true, invalidVariables: [], availableVariables: ['user.firstName'] }
   */
  validateTemplate(template: {
    content: string;
    subject?: string;
    entityType?: string
  }): {
    isValid: boolean;
    invalidVariables: string[];
    availableVariables: string[];
  } {
    if (!template.entityType) {
      return {
        isValid: true,
        invalidVariables: [],
        availableVariables: []
      };
    }

    const availableVariables = this.getAvailableVariables(template.entityType);
    const usedVariables = this.extractVariables(
      template.content + (template.subject || '')
    );

    const invalidVariables = usedVariables.filter(
      v => !availableVariables.includes(v.split('.')[0])
    );

    return {
      isValid: invalidVariables.length === 0,
      invalidVariables,
      availableVariables,
    };
  }

  /**
   * Extract all variables from a text
   * @param text The text to extract variables from
   * @returns An array of variables found in the text
   * @example
   * const text = 'Hello, {{user.firstName}}!';
   * const variables = extractVariables(text);
   * // ['user.firstName']
   */
  private extractVariables(text: string): string[] {
    const matches = text.matchAll(/\{\{(\w+(?:\.\w+)*)\}\}/g);
    return Array.from(matches, m => m[1]);
  }

  /**
   * List all registered entities
   */
  getRegisteredEntities(): string[] {
    return Object.keys(TEMPLATE_ENTITIES);
  }

  /**
   * Get complete information about an entity
   */
  getEntityInfo(entityType: string) {
    const entity = TEMPLATE_ENTITIES[entityType as EntityType];

    if (!entity) {
      return null;
    }

    return {
      entityType,
      columns: entity.columns,
      variables: this.getAvailableVariables(entityType),
      label: entity.label,
      hasCustomMapping: !!entity.customVariables,
    };
  }

  /**
   * Get complete information about all entities
   */
  getAllEntitiesInfo() {
    return Object.keys(TEMPLATE_ENTITIES).map(entityType => ({
      entityType,
      columns: TEMPLATE_ENTITIES[entityType as EntityType].columns,
      variables: this.getAvailableVariables(entityType),
      label: TEMPLATE_ENTITIES[entityType as EntityType].label,
      hasCustomMapping: !!TEMPLATE_ENTITIES[entityType as EntityType].customVariables,
    }))
  }

}

export const TemplateProcessor = new TemplateProcessorClass();