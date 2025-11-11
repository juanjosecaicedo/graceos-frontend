import fs from 'fs';
import path from 'path';
import readline from 'readline';

// =============== ARGUMENTS & FLAGS ===============
// Usage:
//   pnpm run generate:module <ModuleName> [--with-meta|-m] [--no-visible]
// If flags are omitted, we ask interactively whether to include metadata.

// Get the module name from command line arguments
const rawArgs = process.argv.slice(2);
const moduleName = rawArgs[0];

if (!moduleName) {
  console.error('Error: Please provide a module name');
  console.log('Usage: pnpm run generate:module <ModuleName> [--with-meta|-m] [--no-visible]');
  console.log('Example: pnpm run generate:module Products --with-meta');
  process.exit(1);
}

// Parse flags
let withMeta: boolean | undefined; // undefined → ask interactively
let metaVisible = true;
for (const arg of rawArgs.slice(1)) {
  if (arg === '--with-meta' || arg === '-m') withMeta = true;
  if (arg === '--no-meta') withMeta = false;
  if (arg === '--no-visible') metaVisible = false;
}

// Helper functions
function toCamelCase(str: string): string {
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function toPascalCase(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toPlural(str: string): string {
  if (str.endsWith('s')) return str;
  if (str.endsWith('y')) return str.slice(0, -1) + 'ies';
  return str.toLowerCase() + 's';
}

function toSingular(str: string): string {
  if (str.endsWith('ies')) return str.slice(0, -3) + 'y';
  if (str.endsWith('s')) return str.slice(0, -1);
  return str;
}

function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

// Create directories if they don't exist
function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Small helper to ask a question on TTY
async function askYesNo(question: string, def: boolean): Promise<boolean> {
  if (!process.stdin.isTTY) return def;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer: string = await new Promise((resolve) => rl.question(question, resolve));
  rl.close();
  const v = answer.trim().toLowerCase();
  if (!v) return def;
  return ['y', 'yes', 's', 'si', 'sí'].includes(v);
}

// Generate naming conventions
const modulePascal = toPascalCase(moduleName);
const moduleCamel = toCamelCase(moduleName);
const moduleKebab = toKebabCase(moduleName);
const modulePlural = toPlural(moduleCamel);
const moduleSingular = toSingular(moduleCamel);
const moduleSingularPascal = toPascalCase(moduleSingular);

// Base module path
const moduleBasePath = path.join('src', 'modules', moduleKebab);

// Module subdirectories
interface Directories {
  base: string;
  dbSchema: string;
  repositories: string;
  services: string;
  validations: string;
  types: string;
  hooks: string;
  components: string;
  api: string;
  apiById: string;
}

const directories: Directories = {
  base: moduleBasePath,
  dbSchema: path.join(moduleBasePath, 'db-schema'),
  repositories: path.join(moduleBasePath, 'repositories'),
  services: path.join(moduleBasePath, 'services'),
  validations: path.join(moduleBasePath, 'validations'),
  types: path.join(moduleBasePath, 'types'),
  hooks: path.join(moduleBasePath, 'hooks'),
  components: path.join(moduleBasePath, 'components'),
  api: path.join('src', 'app', 'api', moduleKebab),
  apiById: path.join('src', 'app', 'api', moduleKebab, '[id]'),
};

// File paths
interface FilePaths {
  schema: string;
  metaSchema: string;
  repository: string;
  service: string;
  validation: string;
  types: string;
  moduleIndex: string;
  hooksIndex: string;
  componentsIndex: string;
  apiRoute: string;
  apiByIdRoute: string;
}

const filePaths: FilePaths = {
  schema: path.join(directories.dbSchema, `${modulePlural}.ts`),
  metaSchema: path.join(directories.dbSchema, `${moduleSingular}_meta.ts`),
  repository: path.join(directories.repositories, `${moduleSingular}Repository.ts`),
  service: path.join(directories.services, `${moduleSingular}Service.ts`),
  validation: path.join(directories.validations, `${moduleSingular}Validation.ts`),
  types: path.join(directories.types, `index.ts`),
  moduleIndex: path.join(directories.base, 'index.ts'),
  hooksIndex: path.join(directories.hooks, 'index.ts'),
  componentsIndex: path.join(directories.components, 'index.ts'),
  apiRoute: path.join(directories.api, 'route.ts'),
  apiByIdRoute: path.join(directories.apiById, 'route.ts'),
};

// ==================== TEMPLATES ====================

// Schema template
const schemaTemplate = `import { mysqlTable, varchar } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";

export const ${modulePlural} = mysqlTable("${modulePlural}", {
  id,
  name: varchar("name", { length: 150 }).notNull(),
  createdAt,
  updatedAt,
})

export type ${modulePascal} = typeof ${modulePlural}.$inferSelect
export type New${toPascalCase(toSingular(modulePascal))} = typeof ${modulePlural}.$inferInsert
`;

// Meta schema template (conditional)
const metaSchemaTemplate = (visible: boolean) => `import { mysqlTable, varchar, text, int${visible ? ', tinyint' : ''} } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers";
import { ${modulePlural} } from "@/modules/${moduleKebab}/db-schema/${modulePlural}"

export const ${moduleSingular}Meta = mysqlTable("${moduleSingular}_meta", {
  id,
  ${moduleSingular}Id: int("${moduleSingular}_id").notNull().references(() => ${modulePlural}.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  value: text("value"),
  ${visible ? 'visible: tinyint("visible").default(1).notNull(),' : ''}
  createdAt,
  updatedAt,
})

export type ${moduleSingularPascal}Meta = typeof ${moduleSingular}Meta.$inferSelect
export type New${moduleSingularPascal}Meta = typeof ${moduleSingular}Meta.$inferInsert
`;

// Repository templates (with or without meta)
const repositoryTemplateNoMeta = `import { New${toPascalCase(toSingular(modulePascal))}, ${modulePlural} } from "@/modules/${moduleKebab}/db-schema/${modulePlural}";
import { BaseRepository } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ${toPascalCase(moduleSingular)}RepositoryClass extends BaseRepository<typeof ${modulePlural}, New${toPascalCase(toSingular(modulePascal))}, any> {
  constructor() {
    super(${modulePlural}, ${modulePlural}.id);
  }

  /**
   * Find ${moduleSingular} by name
   */
  async findByName(name: string) {
    return super.findBy(${modulePlural}.name, name, 1);
  }

  /**
   * Get all ${modulePlural} with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const ${toPascalCase(moduleSingular)}Repository = new ${toPascalCase(moduleSingular)}RepositoryClass();
`;

const repositoryTemplateWithMeta = (visible: boolean) => `import { New${toPascalCase(toSingular(modulePascal))}, ${modulePlural} } from "@/modules/${moduleKebab}/db-schema/${modulePlural}";
import { ${moduleSingular}Meta } from "@/modules/${moduleKebab}/db-schema/${moduleSingular}_meta";
import { BaseRepository, MetaConfig } from "@/repositories/baseRepository";
import { SortOptions } from "@/lib/searchCriteriaBuilder";

class ${toPascalCase(moduleSingular)}RepositoryClass extends BaseRepository<typeof ${modulePlural}, New${toPascalCase(toSingular(modulePascal))}, any> {
  constructor() {
    const metaConfig: MetaConfig = {
      table: ${moduleSingular}Meta,
      ownerField: ${moduleSingular}Meta.${moduleSingular}Id,
      nameField: ${moduleSingular}Meta.name,
      valueField: ${moduleSingular}Meta.value,
      ${visible ? 'visibleField: ' + moduleSingular + 'Meta.visible,' : ''}
    };
    super(${modulePlural}, ${modulePlural}.id, metaConfig);
  }

  /**
   * Find ${moduleSingular} by name
   */
  async findByName(name: string) {
    return super.findBy(${modulePlural}.name, name, 1);
  }

  /**
   * Get all ${modulePlural} with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: 'search' | 'exact'| 'in' }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }
}

export const ${toPascalCase(moduleSingular)}Repository = new ${toPascalCase(moduleSingular)}RepositoryClass();
`;

// Service template (unchanged, but we add a comment about meta)
const serviceTemplate = `import { New${toPascalCase(toSingular(modulePascal))}, ${modulePlural} } from "@/modules/${moduleKebab}/db-schema/${modulePlural}";
import { ${toPascalCase(moduleSingular)}Repository } from "@/modules/${moduleKebab}/repositories/${moduleSingular}Repository";
import { BaseService } from "@/services/baseService";

class ${toPascalCase(moduleSingular)}ServiceClass extends BaseService<typeof ${toPascalCase(moduleSingular)}Repository, New${toPascalCase(toSingular(modulePascal))}, any> {
  constructor() {
    super(${toPascalCase(moduleSingular)}Repository);
  }

  /**
   * Get ${moduleSingular} by name
   */
  async getByName(name: string) {
    return await (this.repository as any).findByName(name);
  }

  /**
   * Define filter configuration for the service
   */
  protected getFilterConfig() {
    return {
      search: { field: ${modulePlural}.name, type: 'search' as const },
      type: { field: ${modulePlural}.name, type: 'exact' as const }
    };
  }

  /**
   * Define sort configuration for dynamic sorting
   */
  protected getSortConfig() {
    return {
      name: ${modulePlural}.name,
      createdAt: ${modulePlural}.createdAt,
      updatedAt: ${modulePlural}.updatedAt
    };
  }

  /**
   * Define default sort configuration
   */
  protected getDefaultSort() {
    return { field: ${modulePlural}.createdAt, direction: 'desc' as const };
  }

  /**
   * Pre-process data before creating
   */
  protected async beforeCreate(data: New${toPascalCase(toSingular(modulePascal))}): Promise<New${toPascalCase(toSingular(modulePascal))}> {
    // Add any pre-processing logic here
    return data;
  }

  /**
   * Pre-process data before updating
   */
  protected async beforeUpdate(id: number, data: Partial<New${toPascalCase(toSingular(modulePascal))}>): Promise<Partial<New${toPascalCase(toSingular(modulePascal))}>> {
    // Add any pre-processing logic here
    return data;
  }
}

export const ${toPascalCase(moduleSingular)}Service = new ${toPascalCase(moduleSingular)}ServiceClass();
`;

// Validation template
const validationTemplate = `import { z } from "zod";

/**
 * Schema for creating a new ${moduleSingular}
 */
export const create${toPascalCase(moduleSingular)}Schema = z.object({
  name: z.string().min(1, "Name is required").max(150, "Name must be less than 150 characters"),
});

/**
 * Schema for updating a ${moduleSingular}
 */
export const update${toPascalCase(moduleSingular)}Schema = z.object({
  name: z.string().min(1, "Name is required").max(150, "Name must be less than 150 characters").optional(),
});

/**
 * Schema for query parameters
 */
export const ${modulePlural}QuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.string().optional(),
});

/**
 * Type inference for create schema
 */
export type Create${toPascalCase(moduleSingular)}Input = z.infer<typeof create${toPascalCase(moduleSingular)}Schema>;

/**
 * Type inference for update schema
 */
export type Update${toPascalCase(moduleSingular)}Input = z.infer<typeof update${toPascalCase(moduleSingular)}Schema>;

/**
 * Type inference for query schema
 */
export type ${toPascalCase(moduleSingular)}QueryInput = z.infer<typeof ${modulePlural}QuerySchema>;
`;

// Types template
const typesTemplate = `/**
 * Additional types for ${moduleName} module
 *
 * Export any custom types, interfaces, or type utilities here
 */

// Example: Custom response types
export interface ${modulePascal}Response {
  success: boolean;
  data?: any;
  message?: string;
}

// Example: Custom filter types
export interface ${modulePascal}Filters {
  search?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
}
`;

// Module index template
const moduleIndexTemplate = `/**
 * ${moduleName} Module
 *
 * This module contains all the logic related to ${moduleName.toLowerCase()}
 * If you generated with metadata support, read docs/metadata-tables.md
 */

// Database Schema
export * from "./db-schema/${modulePlural}";

// Repository
export * from "./repositories/${moduleSingular}Repository";

// Service
export * from "./services/${moduleSingular}Service";

// Validations
export * from "./validations/${moduleSingular}Validation";

// Types
export * from "./types";

// Hooks
export * from "./hooks";

// Components
export * from "./components";
`;

// Hooks index template
const hooksIndexTemplate = `/**
 * Hooks for ${moduleName} module
 *
 * Custom React hooks for ${moduleName.toLowerCase()} functionality
 */

// Export your custom hooks here
// Example:
// export * from "./use${modulePascal}";
`;

// Components index template
const componentsIndexTemplate = `/**
 * Components for ${moduleName} module
 *
 * React components specific to ${moduleName.toLowerCase()}
 */

// Export your components here
// Example:
// export * from "./${modulePascal}List";
// export * from "./${modulePascal}Form";
`;

// API Route template (main route with GET and POST)
const apiRouteTemplate = `import { type NextRequest, NextResponse } from "next/server"
import { create${toPascalCase(moduleSingular)}Schema, ${modulePlural}QuerySchema } from "@/modules/${moduleKebab}/validations/${moduleSingular}Validation"
import { ${toPascalCase(moduleSingular)}Service as service } from "@/modules/${moduleKebab}/services/${moduleSingular}Service"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * POST /api/${moduleKebab}
 * Create a new ${moduleSingular}
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "${modulePlural.toUpperCase()}");
  if (!auth.ok) return auth.response;

  const body = await request.json();

  try {
    const result = create${toPascalCase(moduleSingular)}Schema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      });
    }

    const ${moduleSingular} = await service.store(result.data, { request, userId: (auth as any).userId });

    return NextResponse.json({
      data: ${moduleSingular},
    }, {
      status: HTTP_STATUS.CREATED
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    });
  }
}

/**
 * GET /api/${moduleKebab}
 * Get all ${modulePlural} with pagination and filters
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "${modulePlural.toUpperCase()}");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);

  const query = Object.fromEntries(searchParams.entries());
  const result = ${modulePlural}QuerySchema.safeParse(query);

  if (!result.success) {
    return NextResponse.json({
      error: result.error.format(),
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }

  const { page, perPage, search, status } = result.data;

  const filters: Record<string, any> = {};
  if (search) filters.search = search;
  if (status) filters.status = status;

  const ${modulePlural} = await service.index(page, perPage, filters);
  return NextResponse.json(${modulePlural}, { status: HTTP_STATUS.OK });
}
`;

// API Route by ID template (with GET, PUT, DELETE)
const apiByIdRouteTemplate = `import { type NextRequest, NextResponse } from "next/server"
import { ${toPascalCase(moduleSingular)}Service as service } from "@/modules/${moduleKebab}/services/${moduleSingular}Service"
import { update${toPascalCase(moduleSingular)}Schema } from "@/modules/${moduleKebab}/validations/${moduleSingular}Validation"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"

/**
 * GET /api/${moduleKebab}/[id]
 * Get a single ${moduleSingular} by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "${modulePlural.toUpperCase()}");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);
  const ${moduleSingular} = await service.show(id);
  return NextResponse.json(${moduleSingular});
}

/**
 * PUT /api/${moduleKebab}/[id]
 * Update a ${moduleSingular}
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "${modulePlural.toUpperCase()}");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await request.json();

  try {
    const result = update${toPascalCase(moduleSingular)}Schema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const ${moduleSingular} = await service.update(Number.parseInt(id), result.data, { request, userId: (auth as any).userId });

    return NextResponse.json(${moduleSingular}[0], {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}

/**
 * DELETE /api/${moduleKebab}/[id]
 * Delete a ${moduleSingular}
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireApiAccess(request, "${modulePlural.toUpperCase()}");
  if (!auth.ok) return auth.response;

  const id = Number.parseInt(params.id);

  try {
    const result = await service.destroy(id, { request, userId: (auth as any).userId });
    return NextResponse.json({
      result
    });
  } catch (e) {
    return NextResponse.json({
      error: e,
    }, {
      status: HTTP_STATUS.BAD_REQUEST
    });
  }
}
`;

// Function to update schema.ts file to export the new schema
function updateSchemaExports(modulePlural: string, moduleKebab: string, withMetaFlag: boolean): boolean {
  const schemaIndexPath = path.join('src', 'drizzle', 'schema.ts');

  if (!fs.existsSync(schemaIndexPath)) {
    console.log(`⚠️  Schema index file not found: ${schemaIndexPath}`);
    return false;
  }

  const exportLines: string[] = [
    `export * from "@/modules/${moduleKebab}/db-schema/${modulePlural}"`,
  ];
  if (withMetaFlag) {
    exportLines.push(`export * from "@/modules/${moduleKebab}/db-schema/${moduleSingular}_meta"`);
  }

  let content = fs.readFileSync(schemaIndexPath, 'utf8');
  let updated = false;
  const lines = content.split('\n');

  for (const exportLine of exportLines) {
    const commentedExportLine = `//${exportLine}`;
    const activeExportExists = lines.some(line => line.trim() === exportLine);
    if (activeExportExists) {
      console.log(`✅ Schema export already active in schema.ts: ${exportLine}`);
      continue;
    }

    const commentedExportExists = lines.some(line => line.trim() === commentedExportLine);

    if (commentedExportExists) {
      content = content.replace(commentedExportLine, exportLine);
      updated = true;
      console.log(`✅ Uncommented schema export in schema.ts: ${exportLine}`);
    } else {
      let insertIndex = -1;

      for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].trim().startsWith('export *') || lines[i].trim().startsWith('//export *')) {
          insertIndex = i + 1;
          break;
        }
      }

      if (insertIndex === -1) {
        insertIndex = lines.length;
      }

      lines.splice(insertIndex, 0, exportLine);
      content = lines.join('\n');
      updated = true;
      console.log(`✅ Added new schema export to schema.ts: ${exportLine}`);
    }
  }

  if (updated) {
    fs.writeFileSync(schemaIndexPath, content);
    return true;
  }

  return false;
}

// ==================== MAIN EXECUTION ====================

(async () => {
  try {
    // Ask interactively if not provided
    if (withMeta === undefined) {
      withMeta = await askYesNo(`¿Deseas habilitar metadatos para este módulo? (y/N): `, false);
      if (withMeta) {
        metaVisible = await askYesNo(`¿Incluir columna de visibilidad (visible)? (Y/n): `, true);
      }
    }

    console.log(`\n🚀 Generating module: ${moduleName}${withMeta ? ' (with metadata)' : ''}\n`);

    const generatedFiles: string[] = [];

    // Create all directories
    console.log('📁 Creating directories...');
    Object.entries(directories).forEach(([_key, dirPath]) => {
      ensureDirectoryExists(dirPath);
    });
    console.log('✅ Directories created\n');

    // Generate schema file
    console.log('📝 Generating files...');
    if (fs.existsSync(filePaths.schema)) {
      console.log(`⚠️  Schema file already exists: ${filePaths.schema} (skipped)`);
    } else {
      fs.writeFileSync(filePaths.schema, schemaTemplate);
      console.log(`✅ Created: ${filePaths.schema}`);
      generatedFiles.push(`- Schema: ${filePaths.schema}`);
    }

    // Generate meta schema if requested
    if (withMeta) {
      if (fs.existsSync(filePaths.metaSchema)) {
        console.log(`⚠️  Meta schema already exists: ${filePaths.metaSchema} (overwriting)`);
      }
      fs.writeFileSync(filePaths.metaSchema, metaSchemaTemplate(metaVisible));
      console.log(`✅ Created: ${filePaths.metaSchema}`);
      generatedFiles.push(`- Meta Schema: ${filePaths.metaSchema}`);
    }

    // Generate repository file (with or without meta)
    if (fs.existsSync(filePaths.repository)) {
      console.log(`⚠️  Repository file already exists: ${filePaths.repository} (overwriting)`);
    }
    const repoContent = withMeta ? repositoryTemplateWithMeta(metaVisible) : repositoryTemplateNoMeta;
    fs.writeFileSync(filePaths.repository, repoContent);
    console.log(`✅ Created: ${filePaths.repository}`);
    generatedFiles.push(`- Repository: ${filePaths.repository}`);

    // Generate service file
    if (fs.existsSync(filePaths.service)) {
      console.log(`⚠️  Service file already exists: ${filePaths.service} (overwriting)`);
    }
    fs.writeFileSync(filePaths.service, serviceTemplate);
    console.log(`✅ Created: ${filePaths.service}`);
    generatedFiles.push(`- Service: ${filePaths.service}`);

    // Generate validation file
    if (fs.existsSync(filePaths.validation)) {
      console.log(`⚠️  Validation file already exists: ${filePaths.validation} (overwriting)`);
    }
    fs.writeFileSync(filePaths.validation, validationTemplate);
    console.log(`✅ Created: ${filePaths.validation}`);
    generatedFiles.push(`- Validation: ${filePaths.validation}`);

    // Generate types file
    if (fs.existsSync(filePaths.types)) {
      console.log(`⚠️  Types file already exists: ${filePaths.types} (overwriting)`);
    }
    fs.writeFileSync(filePaths.types, typesTemplate);
    console.log(`✅ Created: ${filePaths.types}`);
    generatedFiles.push(`- Types: ${filePaths.types}`);

    // Generate module index
    if (fs.existsSync(filePaths.moduleIndex)) {
      console.log(`⚠️  Module index already exists: ${filePaths.moduleIndex} (overwriting)`);
    }
    fs.writeFileSync(filePaths.moduleIndex, moduleIndexTemplate);
    console.log(`✅ Created: ${filePaths.moduleIndex}`);
    generatedFiles.push(`- Module Index: ${filePaths.moduleIndex}`);

    // Generate hooks index
    if (fs.existsSync(filePaths.hooksIndex)) {
      console.log(`⚠️  Hooks index already exists: ${filePaths.hooksIndex} (overwriting)`);
    }
    fs.writeFileSync(filePaths.hooksIndex, hooksIndexTemplate);
    console.log(`✅ Created: ${filePaths.hooksIndex}`);
    generatedFiles.push(`- Hooks Index: ${filePaths.hooksIndex}`);

    // Generate components index
    if (fs.existsSync(filePaths.componentsIndex)) {
      console.log(`⚠️  Components index already exists: ${filePaths.componentsIndex} (overwriting)`);
    }
    fs.writeFileSync(filePaths.componentsIndex, componentsIndexTemplate);
    console.log(`✅ Created: ${filePaths.componentsIndex}`);
    generatedFiles.push(`- Components Index: ${filePaths.componentsIndex}`);

    // Generate API routes
    console.log();
    console.log('📡 Generating API routes...');

    if (fs.existsSync(filePaths.apiRoute)) {
      console.log(`⚠️  API route already exists: ${filePaths.apiRoute} (overwriting)`);
    }
    fs.writeFileSync(filePaths.apiRoute, apiRouteTemplate);
    console.log(`✅ Created: ${filePaths.apiRoute}`);
    generatedFiles.push(`- API Route: ${filePaths.apiRoute}`);

    if (fs.existsSync(filePaths.apiByIdRoute)) {
      console.log(`⚠️  API by ID route already exists: ${filePaths.apiByIdRoute} (overwriting)`);
    }
    fs.writeFileSync(filePaths.apiByIdRoute, apiByIdRouteTemplate);
    console.log(`✅ Created: ${filePaths.apiByIdRoute}`);
    generatedFiles.push(`- API by ID Route: ${filePaths.apiByIdRoute}`);

    // Update schema.ts to export the new schema (and meta, if any)
    console.log();
    const schemaExportUpdated = updateSchemaExports(modulePlural, moduleKebab, withMeta);
    if (schemaExportUpdated) {
      generatedFiles.push(`- Schema export updated in: src/drizzle/schema.ts`);
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎉 Successfully generated module: ${moduleName}`);
    console.log(`${'='.repeat(60)}\n`);

    console.log('📦 Module structure:');
    console.log(`   src/modules/${moduleKebab}/`);
    console.log(`   ├── db-schema/`);
    console.log(`   │   └── ${modulePlural}.ts`);
    if (withMeta) {
      console.log(`   │   └── ${moduleSingular}_meta.ts`);
    }
    console.log(`   ├── repositories/`);
    console.log(`   │   └── ${moduleSingular}Repository.ts`);
    console.log(`   ├── services/`);
    console.log(`   │   └── ${moduleSingular}Service.ts`);
    console.log(`   ├── validations/`);
    console.log(`   │   └── ${moduleSingular}Validation.ts`);
    console.log(`   ├── types/`);
    console.log(`   │   └── index.ts`);
    console.log(`   ├── hooks/`);
    console.log(`   │   └── index.ts`);
    console.log(`   ├── components/`);
    console.log(`   │   └── index.ts`);
    console.log(`   └── index.ts`);
    console.log();
    console.log(`   src/app/api/${moduleKebab}/`);
    console.log(`   ├── route.ts (GET, POST)`);
    console.log(`   └── [id]/`);
    console.log(`       └── route.ts (GET, PUT, DELETE)`);

    console.log(`\n📋 Next steps:`);
    console.log(`   1. Review the schema in: ${filePaths.schema}`);
    if (withMeta) {
      console.log(`   1b. Review the meta schema in: ${filePaths.metaSchema}`);
      console.log(`   💡 Tip: Revisa docs/metadata-tables.md para mejores prácticas y API de metadatos.`);
    }
    console.log(`   2. Customize the repository in: ${filePaths.repository}`);
    console.log(`   3. Customize the service in: ${filePaths.service}`);
    console.log(`   4. Add validations in: ${filePaths.validation}`);
    console.log(`   5. Customize API routes in: ${filePaths.apiRoute}`);
    console.log(`   6. Run database generate migration: pnpm run db:generate`);
    console.log(`   7. Run database migration: pnpm run db:migrate`);
    console.log(`   8. Create pages in: src/app/(dashboard)/${moduleKebab}/\n`);
  } catch (error) {
    console.error('❌ Error generating module:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
})();
