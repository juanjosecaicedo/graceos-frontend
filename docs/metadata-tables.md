# Soporte de Tablas de Metadatos (`*_meta`)

Fecha: 2025-11-10
Estado: Activo (opt‑in)

## Resumen
Se añadió soporte nativo para tablas de metadatos (patrón `*_meta`) en el `BaseRepository` y `BaseService`. Este soporte permite asociar pares `name`/`value` a una entidad, con un campo `visible` opcional para controlar su exposición, evitando la complejidad de EAV al leer.

Este soporte es opt‑in: solo se activa cuando el repositorio concreto se construye con un `metaConfig`. No rompe compatibilidad con el código existente.

## Convenciones del esquema
Nombre de tabla sugerido: `entity_meta` (p. ej. `church_meta`).

Columnas mínimas:
- `id` (PK, autoincremental) — opcional para la librería, pero recomendado.
- `owner_id` — FK a la entidad principal (p. ej., `church_id`).
- `name` — clave del metadato (string, indexado).
- `value` — valor del metadato (string/text/JSON según necesidad).
- `visible` — opcional (`TINYINT(1)`/boolean), por defecto 1.

Recomendaciones:
- Índice compuesto único `(owner_id, name)` para idempotencia y upsert eficiente.
- Índices por `name` y `visible` para búsquedas frecuentes.

## API disponible
Las siguientes capacidades se exponen en el repositorio base y, por conveniencia, en el servicio base.

Repositorio (`BaseRepository`):
- `hasMeta(): boolean`
- `listMeta(ownerId: number, opts?: { visibleOnly?: boolean })`
- `getMetaValue<T = any>(ownerId: number, name: string, defaultValue?: T)`
- `setMeta(ownerId: number, name: string, value: any, visible?: any)`
- `setMetas(ownerId: number, metas: Array<{ name: string; value: any; visible?: any }>, opts?: { mode?: 'merge' | 'replace' })`
- `deleteMeta(ownerId: number, name?: string)`
- `findOwnerIdsByMeta(name: string, value: any, opts?: { visibleOnly?: boolean }): Promise<number[]>`
- `findByMeta(name: string, value: any, opts?: { visibleOnly?: boolean })`

Servicio (`BaseService`): mismos métodos de conveniencia que delegan al repositorio. Si el repositorio no tiene `metaConfig`, estos métodos lanzan error explícito.

## Configuración en un repositorio concreto
```ts
import { BaseRepository, MetaConfig } from '@/repositories/baseRepository'
import { churches, churchMeta } from '@/drizzle/schema'

export class ChurchRepository extends BaseRepository<typeof churches, InsertChurch, SelectChurch> {
  constructor() {
    const metaConfig: MetaConfig = {
      table: churchMeta,
      ownerField: churchMeta.churchId, // FK a la entidad
      nameField: churchMeta.name,
      valueField: churchMeta.value,
      visibleField: churchMeta.visible, // opcional
      // idField: churchMeta.id, // opcional
    }
    super(churches, churches.id, metaConfig)
  }
}
```

## Uso desde el servicio
```ts
// Listar todos los metadatos de una iglesia
await churchService.listMeta(churchId)

// Obtener un metadato especifico (con valor por defecto)
const tema = await churchService.getMetaValue<string>(churchId, 'tema', 'General')

// Crear/Reemplazar un metadato
await churchService.setMeta(churchId, 'tema', 'Navidad', 1)

// Crear/Reemplazar varios metadatos (merge por defecto)
await churchService.setMetas(churchId, [
  { name: 'tema', value: 'Navidad', visible: 1 },
  { name: 'ubicacion', value: 'Salón A' },
])

// Borrar un metadato o todos
await churchService.deleteMeta(churchId, 'tema')
await churchService.deleteMeta(churchId)

// Buscar por metadato
const ids = await churchService.findOwnerIdsByMeta('tema', 'Navidad', { visibleOnly: true })
const churchesByMeta = await churchService.findByMeta('tema', 'Navidad')
```

## Ejemplo de migración (Drizzle / MySQL)
```ts
// drizzle/migrations/xxxx_church_meta.ts
import { mysqlTable, int, varchar, text, tinyint, serial, index, unique } from 'drizzle-orm/mysql-core'

export const churchMeta = mysqlTable('church_meta', {
  id: serial('id').primaryKey(),
  churchId: int('church_id').notNull(),
  name: varchar('name', { length: 191 }).notNull(),
  value: text('value').notNull(),
  visible: tinyint('visible').default(1).notNull(),
}, (t) => ({
  byOwner: index('idx_church_meta_owner').on(t.churchId),
  byName: index('idx_church_meta_name').on(t.name),
  uniqOwnerName: unique('uq_church_meta_owner_name').on(t.churchId, t.name),
}))
```

Nota: ajusta tipos/longitudes según tus necesidades (p. ej., `json` si prefieres valores estructurados).

## Modos de escritura masiva
- `setMetas(..., { mode: 'merge' })` (por defecto):
  - Elimina claves existentes con los mismos `name` para el `ownerId` y luego inserta las nuevas.
- `setMetas(..., { mode: 'replace' })`:
  - Elimina todos los metadatos del `ownerId` y luego inserta los nuevos.

## Consideraciones de visibilidad
Si configuras `visibleField` en `MetaConfig`:
- `listMeta(..., { visibleOnly: true })` devuelve solo filas con `visible = 1`.
- `findOwnerIdsByMeta(..., { visibleOnly: true })` filtra por `visible = 1`.
Si no incluyes `visibleField`, el parámetro `visibleOnly` se ignora.

## Buenas prácticas
- Añade el índice único `(owner_id, name)` para evitar duplicados y posibilitar futuros UPSERTs.
- Define `value` como `TEXT` o `JSON` según el tipo de datos que almacenes.
- Evita usar metadatos para campos principales consultados constantemente; para eso considera columnas normales.

## Errores comunes y soluciones
- "Meta not configured for this repository": crea el repositorio con `metaConfig` y usa los `fields` correctos del esquema Drizzle.
- Problemas de tipos con Drizzle al construir condiciones dinámicas: el repositorio ya incluye estrechamientos de tipo (`as any`) donde Drizzle no infiere correctamente expresiones dinámicas.
- Duplicados de metadatos: configura el índice único o usa `setMeta`/`setMetas` que eliminan previamente las claves existentes.

## Interacción con paginación/búsquedas
El soporte de metadatos es independiente de `SearchCriteriaBuilder`. Para obtener entidades por meta puedes usar `findByMeta(name, value, opts)` que resuelve IDs y luego consulta la tabla principal con `inArray`.

## Checklist de adopción
1. Crear la tabla `*_meta` y ejecutar la migración Drizzle.
2. Extender tu repositorio desde `BaseRepository` y pasar `metaConfig` en el constructor.
3. Usar los métodos de servicio para leer/escribir metadatos.
4. (Opcional) Añadir índices sugeridos y `visible` si aplican.
5. Añadir pruebas unitarias según tus casos de uso.

## Compatibilidad
- Esta funcionalidad no requiere cambios en repositorios/servicios existentes si no se usa `metaConfig`.
- Requiere Drizzle ORM y el esquema tipado en `@/drizzle/schema`.

## Cambios recientes
- 2025-11-10: Se incorporó el soporte de metadatos en `BaseRepository`/`BaseService` y se corrigieron errores de tipos (`TS2322`) en cláusulas `where` dinámicas.
