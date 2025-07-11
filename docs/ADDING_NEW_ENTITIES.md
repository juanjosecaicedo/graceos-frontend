# Cómo Agregar Nuevas Entidades al Sistema de Permisos

Esta guía explica cómo agregar nuevas entidades al sistema de gestión de permisos de la aplicación.

## Pasos para Agregar una Nueva Entidad

### 1. Actualizar las Constantes de Permisos

Edita el archivo `src/lib/permissionManager.ts` y agrega la nueva entidad al objeto `PERMISSIONS`:

```typescript
export const PERMISSIONS = {
  // ... entidades existentes ...
  
  // Nueva entidad - ejemplo: SERMONS (Sermones)
  SERMONS: {
    CREATE: 'create_sermons',
    VIEW: 'view_sermons',
    EDIT: 'edit_sermons',
    DELETE: 'delete_sermons',
  },
  
  // Otra entidad - ejemplo: DONATIONS (Donaciones)
  DONATIONS: {
    CREATE: 'create_donations',
    VIEW: 'view_donations',
    EDIT: 'edit_donations',
    DELETE: 'delete_donations',
  },
} as const;
```

### 2. Actualizar los Mapas de Traducción en el Frontend

En el archivo `src/app/(dashboard)/roles/page.tsx`, actualiza las funciones de mapeo:

```typescript
// Actualizar entityMap en formatPermissionName
const entityMap: Record<string, string> = {
  // ... entidades existentes ...
  'sermons': 'Sermones',
  'donations': 'Donaciones',
}

// Actualizar categoryMap en getPermissionCategory
const categoryMap: Record<string, string> = {
  // ... entidades existentes ...
  'sermons': 'Contenido',
  'donations': 'Finanzas',
}
```

### 3. Crear el Schema de Base de Datos (si es necesario)

Si la entidad requiere una nueva tabla, crea el schema en `src/drizzle/schema/`:

```typescript
// src/drizzle/schema/sermons.ts
import { mysqlTable, varchar, text, timestamp } from "drizzle-orm/mysql-core"
import { id, createdAt, updatedAt } from "@/drizzle/schemaHelpers"

export const sermons = mysqlTable("sermons", {
  id,
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  preacher: varchar("preacher", { length: 100 }),
  date: timestamp("date"),
  createdAt,
  updatedAt,
})

export type Sermon = typeof sermons.$inferSelect
export type NewSermon = typeof sermons.$inferInsert
```

### 4. Actualizar el Índice de Schemas

Agrega la nueva entidad al archivo `src/drizzle/schema/index.ts`:

```typescript
export * from "./sermons"

// En el objeto schema consolidado:
import {
  // ... imports existentes ...
  sermons,
} from "./index"

export const schema = {
  // ... schemas existentes ...
  sermons,
}
```

### 5. Crear Repository y Service (si es necesario)

Si necesitas operaciones CRUD para la entidad:

```typescript
// src/repositories/sermonsRepository.ts
import { NewSermon, sermons } from "@/drizzle/schema"
import { BaseRepository } from "@/lib/baseRepository"

class SermonsRepositoryClass extends BaseRepository<typeof sermons, NewSermon, any> {
  constructor() {
    super(sermons, sermons.id)
  }
}

export const SermonsRepository = new SermonsRepositoryClass()
```

```typescript
// src/services/sermonsService.ts
import { NewSermon, sermons } from "@/drizzle/schema"
import { SermonsRepository } from "@/repositories/sermonsRepository"
import { BaseService } from "@/lib/baseService"

class SermonsServiceClass extends BaseService<typeof SermonsRepository, NewSermon, any> {
  constructor() {
    super(SermonsRepository)
  }
}

export const SermonsService = new SermonsServiceClass()
```

### 6. Crear API Routes (si es necesario)

```typescript
// src/app/api/sermons/route.ts
import { type NextRequest, NextResponse } from "next/server"
import { SermonsService } from "@/services/sermonsService"
import { checkPermission, PERMISSIONS } from "@/lib/permissionManager"

export async function GET(request: NextRequest) {
  const userId = getUserIdFromToken(request) // Implementar según tu sistema de auth
  
  if (!await checkPermission(userId, PERMISSIONS.SERMONS.VIEW)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }
  
  // Lógica para obtener sermones...
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromToken(request)
  
  if (!await checkPermission(userId, PERMISSIONS.SERMONS.CREATE)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }
  
  // Lógica para crear sermón...
}
```

### 7. Ejecutar Migraciones de Base de Datos

Si creaste nuevos schemas:

```bash
pnpm db:generate  # Generar migraciones
pnpm db:push      # Aplicar cambios a la base de datos
```

### 8. Asignar Permisos a Roles

Una vez agregada la entidad, puedes asignar permisos usando la interfaz web o programáticamente:

```typescript
// Ejemplo: Asignar permisos de sermones al rol de Pastor
await RolePermissionService.create({
  roleId: pastorRoleId,
  permission: PERMISSIONS.SERMONS.CREATE,
  allowed: true
})

await RolePermissionService.create({
  roleId: pastorRoleId,
  permission: PERMISSIONS.SERMONS.VIEW,
  allowed: true
})
```

## Ejemplo Completo: Agregando Entidad "Biblioteca"

### 1. Permisos
```typescript
LIBRARY: {
  CREATE: 'create_library',
  VIEW: 'view_library',
  EDIT: 'edit_library',
  DELETE: 'delete_library',
},
```

### 2. Traducciones
```typescript
'library': 'Biblioteca',  // en entityMap
'library': 'Contenido',   // en categoryMap
```

### 3. Schema
```typescript
export const library = mysqlTable("library", {
  id,
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 100 }),
  isbn: varchar("isbn", { length: 20 }),
  available: boolean("available").default(true),
  createdAt,
  updatedAt,
})
```

### 4. Uso en Componentes
```typescript
// Verificar permisos antes de mostrar UI
const canCreateBooks = await PermissionManager.userHasPermission(userId, PERMISSIONS.LIBRARY.CREATE)

if (canCreateBooks) {
  // Mostrar botón "Agregar Libro"
}
```

## Mejores Prácticas

1. **Nomenclatura Consistente**: Usa nombres descriptivos y consistentes para las entidades
2. **Permisos Granulares**: Siempre incluye los 4 permisos CRUD básicos
3. **Traducciones**: Mantén las traducciones actualizadas en el frontend
4. **Documentación**: Documenta el propósito de cada nueva entidad
5. **Testing**: Prueba los permisos después de agregar nuevas entidades

## Verificación

Después de agregar una nueva entidad, verifica que:

- [ ] Los permisos aparecen en la interfaz de roles
- [ ] Los badges son clickeables y funcionan correctamente
- [ ] La matriz de permisos muestra la nueva entidad
- [ ] Las API routes respetan los permisos
- [ ] Los usuarios pueden ser asignados/removidos de los permisos

## Troubleshooting

### Error: "Invalid permission"
- Verifica que el permiso esté definido en `PERMISSIONS`
- Asegúrate de que el nombre del permiso siga el patrón `action_entity`

### Los permisos no aparecen en la interfaz
- Verifica que las traducciones estén actualizadas
- Revisa que `getAllPermissions()` incluya los nuevos permisos

### Error en base de datos
- Ejecuta las migraciones: `pnpm db:push`
- Verifica que el schema esté correctamente definido