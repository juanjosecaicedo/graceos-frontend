# DataTable Component - Componente de Tabla Reutilizable

## Descripción

Se ha creado un componente DataTable reutilizable basado en @tanstack/react-table que proporciona funcionalidades avanzadas de tabla con filtros, búsqueda, paginación, ordenamiento y acciones de edición/eliminación.

## Características

- ✅ **Ordenamiento**: Soporte completo para ordenar columnas
- ✅ **Paginación**: Paginación integrada con controles de navegación
- ✅ **Búsqueda**: Búsqueda en tiempo real por campos específicos
- ✅ **Filtros**: Sistema de filtros configurable con dropdowns
- ✅ **Selección**: Soporte para selección de filas (opcional)
- ✅ **Acciones**: Botones integrados de editar y eliminar
- ✅ **Toolbar**: Barra de herramientas personalizable
- ✅ **Loading**: Estados de carga integrados
- ✅ **TypeScript**: Completamente tipado con TypeScript
- ✅ **Responsive**: Diseño adaptable a diferentes pantallas

## Estructura de Archivos

```
src/components/data-table/
├── index.ts                    # Exportaciones principales
├── types.ts                    # Interfaces y tipos TypeScript
├── data-table.tsx             # Componente principal
├── data-table-toolbar.tsx     # Componente de barra de herramientas
├── data-table-pagination.tsx  # Componente de paginación
└── example.tsx                # Ejemplo de uso
```

## Uso Básico

### 1. Importar el componente

```typescript
import { DataTable, type DataTableFilter } from '@/components/data-table'
import type { ColumnDef } from '@tanstack/react-table'
```

### 2. Definir las columnas

```typescript
const columns: ColumnDef<YourDataType>[] = [
  {
    accessorKey: 'name',
    header: 'Nombre',
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue('name')}</div>
    )
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => (
      <div className="text-sm text-muted-foreground">{row.getValue('email')}</div>
    )
  }
]
```

### 3. Configurar filtros (opcional)

```typescript
const filters: DataTableFilter[] = [
  {
    key: 'status',
    label: 'Filtrar por estado',
    value: statusFilter,
    onChange: setStatusFilter,
    options: [
      { label: 'Todos', value: 'all' },
      { label: 'Activo', value: 'active' },
      { label: 'Inactivo', value: 'inactive' }
    ]
  }
]
```

### 4. Usar el componente

```typescript
<DataTable
  columns={columns}
  data={data}
  searchKey="name"
  searchPlaceholder="Buscar..."
  filters={filters}
  loading={loading}
  onEdit={handleEdit}
  onDelete={handleDelete}
  onRefresh={handleRefresh}
  toolbar={<Button>Nuevo</Button>}
  enableSelection={true}
  enableSorting={true}
  pagination={{
    page: currentPage,
    pageSize: 10,
    total: totalItems,
    onPageChange: setCurrentPage,
    onPageSizeChange: setPageSize
  }}
/>
```

## Props del DataTable

| Prop | Tipo | Descripción | Requerido |
|------|------|-------------|-----------|
| `columns` | `ColumnDef<TData, TValue>[]` | Definiciones de columnas | ✅ |
| `data` | `TData[]` | Datos a mostrar | ✅ |
| `searchKey` | `string` | Campo por el cual buscar | ❌ |
| `searchPlaceholder` | `string` | Placeholder del campo de búsqueda | ❌ |
| `onEdit` | `(item: TData) => void` | Función para editar elemento | ❌ |
| `onDelete` | `(id: string \| number) => void` | Función para eliminar elemento | ❌ |
| `onRefresh` | `() => void` | Función para refrescar datos | ❌ |
| `filters` | `DataTableFilter[]` | Configuración de filtros | ❌ |
| `loading` | `boolean` | Estado de carga | ❌ |
| `pagination` | `PaginationConfig` | Configuración de paginación | ❌ |
| `toolbar` | `React.ReactNode` | Contenido adicional del toolbar | ❌ |
| `enableSelection` | `boolean` | Habilitar selección de filas | ❌ |
| `enableSorting` | `boolean` | Habilitar ordenamiento | ❌ |
| `emptyMessage` | `string` | Mensaje cuando no hay datos | ❌ |

## Ejemplo Implementado

El componente ya está implementado en la página de usuarios (`src/app/(dashboard)/users/page.tsx`) con las siguientes características:

- **Columnas**: Usuario, Contacto, Rol, Estado
- **Filtros**: Por rol y estado
- **Búsqueda**: Por nombre de usuario
- **Acciones**: Editar y eliminar usuarios
- **Modal**: Integrado para crear/editar usuarios
- **Paginación**: Configurada con la API

## Ventajas del Nuevo Componente

1. **Reutilizable**: Se puede usar en cualquier parte de la aplicación
2. **Configurable**: Altamente personalizable según las necesidades
3. **Performante**: Optimizado con @tanstack/react-table
4. **Accesible**: Incluye atributos de accesibilidad
5. **Consistente**: Mantiene el diseño del sistema de la aplicación
6. **Tipado**: Completamente tipado con TypeScript

## Migración desde Tabla Manual

Para migrar una tabla manual existente:

1. Definir las columnas usando `ColumnDef`
2. Configurar filtros si es necesario
3. Reemplazar la implementación manual con `<DataTable>`
4. Adaptar las funciones de manejo de datos

## Próximos Pasos

- El componente está listo para ser usado en otras partes de la aplicación
- Se puede extender con más funcionalidades según sea necesario
- Mantiene compatibilidad con el sistema de permisos existente
- Integra perfectamente con el diseño actual de la aplicación