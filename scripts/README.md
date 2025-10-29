# Scripts de Generación

Este directorio contiene scripts para generar código automáticamente en el proyecto.

## 📦 Generación de Módulos (Estructura Modular)

### Comando: `generate:module`

Genera un módulo completo con la nueva estructura modular del proyecto.

#### Uso

```bash
npm run generate:module <NombreModulo>
```

#### Ejemplo

```bash
npm run generate:module Products
```

#### Estructura generada

```
src/modules/products/
├── db-schema/
│   └── products.ts           # Schema de Drizzle ORM
├── repositories/
│   └── productRepository.ts  # Repository pattern
├── services/
│   └── productService.ts     # Business logic
├── validations/
│   └── productValidation.ts  # Zod schemas
├── types/
│   └── index.ts              # TypeScript types
├── hooks/
│   └── index.ts              # React hooks (para agregar)
├── components/
│   └── index.ts              # Componentes React (para agregar)
└── index.ts                  # Módulo index (exporta todo)

src/app/api/products/
├── route.ts                  # GET (list) y POST (create)
└── [id]/
    └── route.ts              # GET (show), PUT (update), DELETE (destroy)
```

#### Características

- ✅ Crea toda la estructura de carpetas del módulo
- ✅ Genera archivos base con templates completos
- ✅ Configura imports y exports automáticamente
- ✅ Actualiza `src/drizzle/schema.ts` con el nuevo schema
- ✅ Usa BaseRepository y BaseService para consistencia
- ✅ Incluye validaciones con Zod
- ✅ **Genera rutas API automáticamente** (GET, POST, PUT, DELETE)
- ✅ Implementa autenticación con `requireApiAccess`
- ✅ Manejo de errores y HTTP status codes
- ✅ Soporta nombres en singular, plural, kebab-case, etc.

#### Pasos después de generar

1. **Actualizar el schema** en `db-schema/[entidad].ts`
2. **Personalizar el repository** si necesitas queries específicas
3. **Personalizar el service** con lógica de negocio
4. **Agregar validaciones** en `validations/`
5. **Personalizar las rutas API** si necesitas endpoints adicionales
6. **Ejecutar migración**: `npm run db:push`
7. **Crear páginas** en `src/app/(dashboard)/[modulo]/`

#### Rutas API Generadas

Las rutas API se generan automáticamente con los siguientes endpoints:

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| GET | `/api/[module]` | Listar todos con paginación | ✅ |
| POST | `/api/[module]` | Crear nuevo recurso | ✅ |
| GET | `/api/[module]/[id]` | Obtener un recurso por ID | ✅ |
| PUT | `/api/[module]/[id]` | Actualizar un recurso | ✅ |
| DELETE | `/api/[module]/[id]` | Eliminar un recurso | ✅ |

**Características de las API routes:**
- ✅ Validación con Zod schemas
- ✅ Autenticación vía `requireApiAccess`
- ✅ Manejo de errores con HTTP_STATUS
- ✅ Paginación y filtros en GET (list)
- ✅ Integración completa con el service layer

---

## 🔧 Generación de Entidades (Estructura Antigua)

### Comando: `generate:entity`

Genera entidades con la estructura antigua del proyecto (antes de la modularización).

#### Uso

```bash
npm run generate:entity <NombreEntidad>
```

#### Ejemplo

```bash
npm run generate:entity Events
```

#### Estructura generada

```
src/
├── drizzle/schema/
│   └── events.ts              # Schema de Drizzle
├── repositories/
│   └── eventRepository.ts     # Repository
└── services/
    └── eventService.ts        # Service
```

**⚠️ Nota**: Este comando está disponible para mantener compatibilidad con la estructura antigua. Para nuevos desarrollos, se recomienda usar `generate:module`.

---

## 🔄 Migración de Entidades Antiguas a Módulos

Si tienes entidades generadas con la estructura antigua y quieres migrarlas a la nueva estructura modular:

### Pasos manuales

1. Crear el módulo nuevo:
   ```bash
   npm run generate:module NombreEntidad
   ```

2. Copiar el código del schema antiguo al nuevo:
   ```
   src/drizzle/schema/entities.ts → src/modules/nombre-entidad/db-schema/entities.ts
   ```

3. Copiar el repository:
   ```
   src/repositories/entityRepository.ts → src/modules/nombre-entidad/repositories/entityRepository.ts
   ```

4. Copiar el service:
   ```
   src/services/entityService.ts → src/modules/nombre-entidad/services/entityService.ts
   ```

5. Actualizar los imports en los archivos copiados:
   - Cambiar `@/drizzle/schema` por `@/modules/nombre-entidad/db-schema/entities`
   - Cambiar `@/repositories/` por `@/modules/nombre-entidad/repositories/`

6. Actualizar `src/drizzle/schema.ts`:
   - Comentar la línea de export antigua
   - El script ya habrá agregado la nueva línea de export

7. Actualizar las referencias en tu código:
   - Buscar imports de la entidad antigua
   - Reemplazar por imports del nuevo módulo

---

## 🎯 Convenciones de Nombrado

El script maneja automáticamente las conversiones de nombres:

| Input     | PascalCase | camelCase | kebab-case | Plural  | Singular |
|-----------|------------|-----------|------------|---------|----------|
| Product   | Product    | product   | product    | products| product  |
| Category  | Category   | category  | category   | categories| category|
| User      | User       | user      | user       | users   | user     |

---

## 📝 Personalización de Templates

Si necesitas modificar los templates generados, edita el archivo:
- **Módulos**: `scripts/generate-module.ts` (TypeScript)
- **Entidades**: `scripts/generate-entity.ts` (TypeScript)

Los templates están definidos como template literals en las variables:
- `schemaTemplate`
- `repositoryTemplate`
- `serviceTemplate`
- `validationTemplate`
- etc.

**Nota**: Los scripts están escritos en TypeScript y se ejecutan con `tsx`.

---

## 🐛 Solución de Problemas

### El comando no encuentra el módulo

Asegúrate de estar en la raíz del proyecto:
```bash
cd /ruta/al/proyecto
npm run generate:module NombreModulo
```

### Errores de imports después de generar

1. Verifica que `src/drizzle/schema.ts` tenga el export correcto
2. Revisa que los paths en tsconfig.json estén configurados
3. Reinicia tu IDE/editor

### El módulo ya existe

Si el módulo ya existe, el script:
- ⏭️ **Saltará** la creación del schema (no sobrescribe)
- 🔄 **Sobrescribirá** repository, service, validations (para actualizar templates)
- ℹ️ Mostrará advertencias sobre archivos existentes

---

## 📚 Recursos Adicionales

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Zod Docs](https://zod.dev/)
- [Next.js Docs](https://nextjs.org/docs)

---

**¿Preguntas o problemas?** Abre un issue en el repositorio del proyecto.
