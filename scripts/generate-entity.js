const fs = require('fs');
const path = require('path');

// Get the entity name from command line arguments
const entityName = process.argv[2];

if (!entityName) {
  console.error('Error: Please provide an entity name');
  console.log('Usage: node scripts/generate-entity.js <EntityName>');
  console.log('Example: node scripts/generate-entity.js Events');
  process.exit(1);
}

// Helper functions
function toCamelCase(str) {
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function toPascalCase(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toPlural(str) {
  if (str.endsWith('s')) return str;
  if (str.endsWith('y')) return str.slice(0, -1) + 'ies';
  return str.toLowerCase() + 's';
}

function toSingular(str) {
  if (str.endsWith('ies')) return str.slice(0, -3) + 'y'; // Plural ending with 'ies'
  if (str.endsWith('s')) return str.slice(0, -1); // Standard plural ending in 's'
  return str; // Return as is if already singular
}

// Generate file paths
const entityPascal = toPascalCase(entityName);
const entityCamel = toCamelCase(entityName);
const entityPlural = toPlural(entityCamel);
const entitySingular = toSingular(entityCamel);

// For schema: use plural (events.ts)
// For repository and service: use singular (eventRepository.ts, eventService.ts)
const schemaPath = path.join('src', 'drizzle', 'schema', `${entityPlural}.ts`);
const repositoryPath = path.join('src', 'repositories', `${entitySingular}Repository.ts`);
const servicePath = path.join('src', 'services', `${entitySingular}Service.ts`);

// Schema template
const schemaTemplate = `import { mysqlTable, int, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const ${entityPlural} = mysqlTable("${entityPlural}", {
  id, 
  name: varchar("name", { length: 150 }).notNull(),
  createdAt,
  updatedAt,
})

export type ${entityPascal} = typeof ${entityPlural}.$inferSelect
export type New${toPascalCase(toSingular(entityPascal))} = typeof ${entityPlural}.$inferInsert
`;

// Repository template
const repositoryTemplate = `import { New${toPascalCase(toSingular(entityPascal))}, ${entityPlural} } from "@/drizzle/schema";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ${toPascalCase(entitySingular)}RepositoryClass extends BaseRepository<typeof ${entityPlural}, New${toPascalCase(toSingular(entityPascal))}, any> {
  constructor() {
    super(${entityPlural}, ${entityPlural}.id);
  }

  /**
   * Find ${entitySingular} by name
   */
  async findByName(name: string) {
    return super.findBy(${entityPlural}.name, name, 1);
  }

  /**
   * Get all ${entityPlural} with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1, 
    perPage = 10, 
    filters: { search?: string, type?: string } = {},
    sortOptions?: SortOptions
  ) {
    const filterConfig = {
      search: { field: ${entityPlural}.name, type: 'search' as const },
      type: { field: ${entityPlural}.name, type: 'exact' as const }
    };

    const sortConfig = {
      name: ${entityPlural}.name,
      createdAt: ${entityPlural}.createdAt,
      updatedAt: ${entityPlural}.updatedAt
    };

    const defaultSort = { field: ${entityPlural}.createdAt, direction: 'desc' as const };

    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const ${toPascalCase(entitySingular)}Repository = new ${toPascalCase(entitySingular)}RepositoryClass();
`;

// Service template
const serviceTemplate = `import { New${toPascalCase(toSingular(entityPascal))}, ${entityPlural} } from "@/drizzle/schema";
import { ${toPascalCase(entitySingular)}Repository } from "@/repositories/${entitySingular}Repository";
import { BaseService } from "@/services/baseService";

class ${toPascalCase(entitySingular)}ServiceClass extends BaseService<typeof ${toPascalCase(entitySingular)}Repository, New${toPascalCase(toSingular(entityPascal))}, any> {
  constructor() {
    super(${toPascalCase(entitySingular)}Repository);
  }

  /**
   * Get ${entitySingular} by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: ${entityPlural}.name, type: 'search' as const },
      type: { field: ${entityPlural}.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: ${entityPlural}.name,
      createdAt: ${entityPlural}.createdAt,
      updatedAt: ${entityPlural}.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: ${entityPlural}.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: New${toPascalCase(toSingular(entityPascal))}): Promise<New${toPascalCase(toSingular(entityPascal))}> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<New${toPascalCase(toSingular(entityPascal))}>): Promise<Partial<New${toPascalCase(toSingular(entityPascal))}>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const ${toPascalCase(entitySingular)}Service = new ${toPascalCase(entitySingular)}ServiceClass();
`;

// Create directories if they don't exist
function ensureDirectoryExists(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Function to update schema.ts file to export the new schema
function updateSchemaExports(entityPlural) {
  const schemaIndexPath = path.join('src', 'drizzle', 'schema.ts');

  if (!fs.existsSync(schemaIndexPath)) {
    console.log(`⚠️  Schema index file not found: ${schemaIndexPath}`);
    return false;
  }

  const exportLine = `export * from "@/drizzle/schema/${entityPlural}"`;
  const commentedExportLine = `//export * from "@/drizzle/schema/${entityPlural}"`;

  let content = fs.readFileSync(schemaIndexPath, 'utf8');
  let updated = false;

  // Check if the export line already exists (uncommented) - use line-by-line check
  const lines = content.split('\n');
  const activeExportExists = lines.some(line => line.trim() === exportLine);

  if (activeExportExists) {
    console.log(`✅ Schema export already active in schema.ts: ${entityPlural}`);
    return true;
  }

  // Check if the export line exists but is commented out
  const commentedExportExists = lines.some(line => line.trim() === commentedExportLine);

  if (commentedExportExists) {
    // Uncomment the line
    content = content.replace(commentedExportLine, exportLine);
    updated = true;
    console.log(`✅ Uncommented schema export in schema.ts: ${entityPlural}`);
  } else {
    // Add new export line at the end of the file
    // Find the last export line to maintain order
    let insertIndex = -1;

    // Find the last export line
    for (let i = lines.length - 1; i >= 0; i--) {
      if (lines[i].trim().startsWith('export *') || lines[i].trim().startsWith('//export *')) {
        insertIndex = i + 1;
        break;
      }
    }

    if (insertIndex === -1) {
      // No export lines found, add at the end
      insertIndex = lines.length;
    }

    lines.splice(insertIndex, 0, exportLine);
    content = lines.join('\n');
    updated = true;
    console.log(`✅ Added new schema export to schema.ts: ${entityPlural}`);
  }

  if (updated) {
    fs.writeFileSync(schemaIndexPath, content);
    return true;
  }

  return false;
}

// Generate files
try {
  const generatedFiles = [];

  // Generate schema file only if it doesn't exist
  ensureDirectoryExists(schemaPath);
  if (fs.existsSync(schemaPath)) {
    console.log(`⚠️  Schema file already exists: ${schemaPath} (skipped)`);
  } else {
    fs.writeFileSync(schemaPath, schemaTemplate);
    console.log(`✅ Created: ${schemaPath}`);
    generatedFiles.push(`- Schema: ${schemaPath}`);
  }

  // Generate repository file
  ensureDirectoryExists(repositoryPath);
  if (fs.existsSync(repositoryPath)) {
    console.log(`⚠️  Repository file already exists: ${repositoryPath} (overwriting)`);
  }
  fs.writeFileSync(repositoryPath, repositoryTemplate);
  console.log(`✅ Created: ${repositoryPath}`);
  generatedFiles.push(`- Repository: ${repositoryPath}`);

  // Generate service file
  ensureDirectoryExists(servicePath);
  if (fs.existsSync(servicePath)) {
    console.log(`⚠️  Service file already exists: ${servicePath} (overwriting)`);
  }
  fs.writeFileSync(servicePath, serviceTemplate);
  console.log(`✅ Created: ${servicePath}`);
  generatedFiles.push(`- Service: ${servicePath}`);

  // Update schema.ts to export the new schema
  const schemaExportUpdated = updateSchemaExports(entityPlural);
  if (schemaExportUpdated) {
    generatedFiles.push(`- Schema export updated in: src/drizzle/schema.ts`);
  }

  console.log(`\n🎉 Successfully generated files for entity: ${entityName}`);
  if (generatedFiles.length > 0) {
    console.log(`\nGenerated files:`);
    generatedFiles.forEach(file => console.log(file));
  }

} catch (error) {
  console.error('Error generating files:', error.message);
  process.exit(1);
}