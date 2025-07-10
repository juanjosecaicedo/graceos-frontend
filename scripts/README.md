# Entity Generator

This script generates repository, service, and schema files for a given entity name.

## Usage

### Recommended: Using npm script (works from any directory)

```bash
npm run generate:entity <EntityName>
```

### Alternative: Direct node command (must be run from project root)

```bash
node scripts/generate-entity.js <EntityName>
```

## Examples

### Using npm script (recommended)

```bash
npm run generate:entity Events
```

### Using direct node command

```bash
# Make sure you're in the project root directory
node scripts/generate-entity.js Events
```

**Important**: If using the direct node command, make sure you're in the project root directory, not inside the scripts folder. Running `node scripts/generate-entity.js` from within the scripts directory will cause a "Cannot find module" error.

This will generate:
- `src/drizzle/schema/events.ts` (plural, only if it doesn't exist)
- `src/repositories/eventRepository.ts` (singular)
- `src/services/eventService.ts` (singular)

## Generated Files

### Schema File (events.ts)
- Uses plural naming convention
- Only created if it doesn't already exist
- Contains basic table structure with common fields (id, name, description, status, createdAt, updatedAt)
- Exports type definitions (Event, NewEvent)

### Repository File (eventRepository.ts)
- Uses singular naming convention
- Extends BaseRepository class
- Includes basic CRUD operations
- Implements filtering and sorting configurations
- Includes custom methods like `findByTitle()`

### Service File (eventService.ts)
- Uses singular naming convention
- Extends BaseService class
- Implements required abstract methods (getFilterConfig, getSortConfig, getDefaultSort)
- Includes hooks for pre-processing (beforeCreate, beforeUpdate)
- Provides business logic layer over repository

## Features

- **Smart Naming**: Automatically handles singular/plural naming conventions
- **Existing File Detection**: Skips schema files that already exist
- **Template-based**: Uses consistent templates following project patterns
- **Type Safety**: Generates TypeScript files with proper type definitions
- **Base Class Integration**: Extends existing BaseRepository and BaseService classes
- **Automatic Schema Export**: Automatically updates `src/drizzle/schema.ts` to export the new schema

## Automatic Schema Export

The script now automatically updates `src/drizzle/schema.ts` to export the newly generated schema. This eliminates the need to manually uncomment or add export lines. The script handles three scenarios:

1. **Export already active**: If the schema is already exported (uncommented), no changes are made
2. **Export commented out**: If the export line exists but is commented (e.g., `//export * from "@/drizzle/schema/members"`), it will be uncommented
3. **Export doesn't exist**: If no export line exists for the schema, a new one will be added at the end of the export list

This ensures that generated schemas are immediately available for import without manual intervention.

## Notes

- The generator is designed to work with the existing project structure
- Schema files use the actual field structure when they already exist
- Repository and service files are always regenerated (overwritten if they exist)
- All generated files follow the project's coding conventions and patterns
- The schema.ts file is automatically updated to export new schemas, resolving import errors
