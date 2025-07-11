# Sistema de Gestión de Permisos

Este documento describe el sistema de gestión de roles y permisos implementado para la administración de la iglesia.

## Características Principales

### 1. Permisos CRUD por Entidad
Cada entidad del sistema tiene permisos estándar de CRUD (Crear, Ver, Editar, Eliminar):

```typescript
// Ejemplos de permisos por entidad
PERMISSIONS.USERS = {
  CREATE: 'create_users',
  VIEW: 'view_users', 
  EDIT: 'edit_users',
  DELETE: 'delete_users'
}

PERMISSIONS.EVENTS = {
  CREATE: 'create_events',
  VIEW: 'view_events',
  EDIT: 'edit_events', 
  DELETE: 'delete_events'
}
```

### 2. Entidades Soportadas
- **USERS** - Usuarios del sistema
- **EVENTS** - Eventos de la iglesia
- **MEMBERS** - Miembros de la iglesia
- **CHURCHES** - Iglesias
- **FINANCES** - Finanzas
- **ATTENDANCE** - Asistencia
- **VOLUNTEERS** - Voluntarios
- **TEAMS** - Equipos
- **QR_CODES** - Códigos QR
- **NOTIFICATIONS** - Notificaciones
- **PERSONAS** - Personas
- **ROLES** - Roles
- **ROLE_PERMISSIONS** - Permisos de roles

### 3. Restricción de Duplicados
Se ha implementado una restricción única en la tabla `roles_permissions` para prevenir combinaciones duplicadas de `roleId` + `permission`.

## Uso del Sistema

### Importar el Sistema de Permisos

```typescript
import { 
  PermissionManager, 
  PERMISSIONS, 
  checkPermission,
  checkAllPermissions,
  checkAnyPermission 
} from "@/lib/permissionManager";
```

### Verificar Permisos de Usuario

```typescript
// Verificar si un usuario tiene un permiso específico
const canCreateUsers = await PermissionManager.userHasPermission(userId, PERMISSIONS.USERS.CREATE);

// Verificar múltiples permisos (todos requeridos)
const canManageUsers = await PermissionManager.userHasAllPermissions(userId, [
  PERMISSIONS.USERS.CREATE,
  PERMISSIONS.USERS.EDIT,
  PERMISSIONS.USERS.DELETE
]);

// Verificar si tiene al menos uno de varios permisos
const canAccessUsers = await PermissionManager.userHasAnyPermission(userId, [
  PERMISSIONS.USERS.VIEW,
  PERMISSIONS.USERS.EDIT
]);
```

### Obtener Permisos de Usuario

```typescript
// Obtener todos los permisos de un usuario
const userPermissions = await PermissionManager.getUserPermissions(userId);

// Obtener permisos CRUD específicos para una entidad
const userEntityPerms = await PermissionManager.getUserEntityPermissions(userId, 'USERS');
// Retorna: { create: boolean, view: boolean, edit: boolean, delete: boolean }
```

### Verificar Permisos de Rol

```typescript
// Verificar si un rol tiene un permiso específico
const roleHasPermission = await PermissionManager.roleHasPermission(roleId, PERMISSIONS.EVENTS.CREATE);
```

### Validar Permisos

```typescript
// Verificar si un permiso existe en el sistema
const isValid = PermissionManager.isValidPermission('create_users'); // true
const isInvalid = PermissionManager.isValidPermission('invalid_permission'); // false

// Obtener todos los permisos disponibles
const allPermissions = getAllPermissions();

// Obtener permisos de una entidad específica
const userPermissions = PermissionManager.getEntityPermissions('USERS');
```

## Uso en Servicios

### RolePermissionService Mejorado

El servicio `RolePermissionService` ha sido mejorado con funcionalidades adicionales:

```typescript
import { RolePermissionService } from "@/services/rolePermissionService";

// Obtener todos los permisos disponibles
const availablePermissions = RolePermissionService.getAllAvailablePermissions();

// Verificar permisos de usuario
const canEdit = await RolePermissionService.checkUserPermission(userId, PERMISSIONS.USERS.EDIT);

// Obtener permisos CRUD de usuario para una entidad
const userPerms = await RolePermissionService.getUserEntityPermissions(userId, 'EVENTS');
```

### Validación Automática

El servicio ahora valida automáticamente que los permisos existan antes de crear o actualizar:

```typescript
// Esto fallará si el permiso no existe en el sistema
await RolePermissionService.create({
  roleId: 1,
  permission: 'invalid_permission', // Error: Invalid permission
  allowed: true
});
```

## Uso en Middleware/API Routes

### Funciones Helper para Middleware

```typescript
import { checkPermission, checkAllPermissions, checkAnyPermission } from "@/lib/permissionManager";

// En un API route o middleware
export async function GET(request: NextRequest) {
  const userId = getUserIdFromToken(request);
  
  // Verificar permiso único
  if (!await checkPermission(userId, PERMISSIONS.USERS.VIEW)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
  }
  
  // Verificar múltiples permisos
  if (!await checkAllPermissions(userId, [PERMISSIONS.USERS.VIEW, PERMISSIONS.USERS.EDIT])) {
    return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
  }
  
  // Continuar con la lógica...
}
```

### Ejemplo de Middleware de Autorización

```typescript
// middleware/auth.ts
export async function authorizeUser(userId: number, requiredPermissions: string[]) {
  const hasPermissions = await checkAllPermissions(userId, requiredPermissions);
  
  if (!hasPermissions) {
    throw new Error('Usuario no autorizado para esta acción');
  }
  
  return true;
}
```

## Ejemplos Prácticos

### Verificar Permisos en Componentes

```typescript
// En un componente React
import { useEffect, useState } from 'react';
import { PermissionManager, PERMISSIONS } from '@/lib/permissionManager';

function UserManagementComponent({ userId }: { userId: number }) {
  const [permissions, setPermissions] = useState({
    canCreate: false,
    canEdit: false,
    canDelete: false,
    canView: false
  });

  useEffect(() => {
    async function checkPermissions() {
      const userPerms = await PermissionManager.getUserEntityPermissions(userId, 'USERS');
      setPermissions(userPerms);
    }
    
    checkPermissions();
  }, [userId]);

  return (
    <div>
      {permissions.canCreate && <button>Crear Usuario</button>}
      {permissions.canEdit && <button>Editar Usuario</button>}
      {permissions.canDelete && <button>Eliminar Usuario</button>}
      {permissions.canView && <div>Lista de usuarios...</div>}
    </div>
  );
}
```

### Configurar Permisos para un Rol

```typescript
// Ejemplo de configuración de permisos para un rol "Editor"
async function setupEditorRole(roleId: number) {
  const editorPermissions = [
    // Permisos de usuarios
    PERMISSIONS.USERS.VIEW,
    PERMISSIONS.USERS.EDIT,
    
    // Permisos de eventos
    PERMISSIONS.EVENTS.CREATE,
    PERMISSIONS.EVENTS.VIEW,
    PERMISSIONS.EVENTS.EDIT,
    
    // Permisos de miembros
    PERMISSIONS.MEMBERS.VIEW,
    PERMISSIONS.MEMBERS.EDIT,
  ];

  for (const permission of editorPermissions) {
    await RolePermissionService.create({
      roleId,
      permission,
      allowed: true
    });
  }
}
```

## Estructura de Base de Datos

### Tabla roles_permissions

```sql
CREATE TABLE roles_permissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  role_id INT NOT NULL,
  permission VARCHAR(100) NOT NULL,
  allowed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE INDEX unique_role_permission (role_id, permission)
);
```

La restricción única `unique_role_permission` previene duplicados de la misma combinación rol-permiso.

## Mejores Prácticas

1. **Siempre validar permisos**: Verificar permisos tanto en el frontend como en el backend
2. **Usar constantes**: Utilizar las constantes `PERMISSIONS` en lugar de strings hardcodeados
3. **Manejo de errores**: Implementar manejo adecuado de errores para permisos denegados
4. **Principio de menor privilegio**: Asignar solo los permisos mínimos necesarios
5. **Auditoría**: Registrar cambios en permisos para auditoría

## Troubleshooting

### Error: "Invalid permission"
- Verificar que el permiso existe en las constantes `PERMISSIONS`
- Usar `getAllPermissions()` para ver todos los permisos disponibles

### Error: "Duplicate entry for key 'unique_role_permission'"
- Ya existe esa combinación de rol-permiso en la base de datos
- Verificar o actualizar el registro existente en lugar de crear uno nuevo

### Error: "User not found" o "Role not found"
- Verificar que el usuario/rol existe en la base de datos
- Verificar que las relaciones están correctamente configuradas