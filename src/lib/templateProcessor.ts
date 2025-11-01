import { TEMPLATE_ENTITIES, EntityType } from '@/lib/templateEntities';
import { DynamicEmailRenderer } from '@/lib/email/dynamic-email-renderer';

interface ProcessedTemplate {
  subject?: string;
  content: string;
  missingVariables: string[];
}

interface RenderedTemplate extends ProcessedTemplate {
  html: string;
}

class TemplateProcessorClass {

  /**
   * Processes and renders a template to HTML
   * 1. Replaces variables {{variable}}
   * 2. Renders JSX with React Email components to HTML
   * @param template The template to process and render
   * @param data The data to use for variable replacement
   * @returns The processed template with HTML rendered
   * @example
   * const template = {
   *   subject: 'Bienvenido {{nombre}} {{apellido}}',
   *   content: '<Container><Text>Hola {{nombre}}</Text><Button href="https://example.com">Click</Button></Container>',
   *   entityType: 'user'
   * };
   * const data = { nombre: 'Juan', apellido: 'Pérez' };
   * const result = await TemplateProcessor.render(template, data);
   * // result.html contiene el HTML completo renderizado
   */
  async render(
    template: { subject?: string; content: string; entityType?: string },
    data: Record<string, any>
  ): Promise<RenderedTemplate> {
    // 1. Procesar variables {{variable}}
    const processed = this.process(template, data);

    try {
      // 2. Renderizar JSX a HTML
      const html = await DynamicEmailRenderer.renderJSXToHTML(processed.content);

      return {
        ...processed,
        html,
      };
    } catch (error) {
      console.error('Error rendering template:', error);
      throw new Error(
        `Failed to render template: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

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
   */
  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Validates that a template does not use variables not available for its entityType
   */
  validateTemplate(template: {
    content: string;
    subject?: string;
    entityType?: string;
  }): {
    isValid: boolean;
    invalidVariables: string[];
    availableVariables: string[];
  } {
    if (!template.entityType) {
      return {
        isValid: true,
        invalidVariables: [],
        availableVariables: [],
      };
    }

    const availableVariables = this.getAvailableVariables(template.entityType);
    const usedVariables = this.extractVariables(
      template.content + (template.subject || '')
    );

    const invalidVariables = usedVariables.filter(
      (v) => !availableVariables.includes(v.split('.')[0])
    );

    return {
      isValid: invalidVariables.length === 0,
      invalidVariables,
      availableVariables,
    };
  }

  /**
   * Extract all variables from a text
   */
  private extractVariables(text: string): string[] {
    const matches = text.matchAll(/\{\{(\w+(?:\.\w+)*)\}\}/g);
    return Array.from(matches, (m) => m[1]);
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
    return Object.keys(TEMPLATE_ENTITIES).map((entityType) => ({
      entityType,
      columns: TEMPLATE_ENTITIES[entityType as EntityType].columns,
      variables: this.getAvailableVariables(entityType),
      label: TEMPLATE_ENTITIES[entityType as EntityType].label,
      hasCustomMapping: !!TEMPLATE_ENTITIES[entityType as EntityType]
        .customVariables,
    }));
  }
}

export const TemplateProcessor = new TemplateProcessorClass();