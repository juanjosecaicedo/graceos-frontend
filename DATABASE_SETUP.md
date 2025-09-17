# Configuración de Base de Datos - Administración Iglesia

## Problema Resuelto ✅

El error "Access denied for user 'root'@'localhost' (using password: YES)" ha sido solucionado mediante la configuración correcta de las variables de entorno.

### Cambios Realizados:

1. **Agregada variable `DB_ROOT_PASSWORD`** al esquema de validación de entorno
2. **Actualizado archivo `.env`** con credenciales de base de datos
3. **Actualizado `env.example`** para incluir todas las variables necesarias

## Opciones de Configuración de Base de Datos

### Opción 1: Usar Docker (Recomendado)

Esta es la forma más fácil de configurar la base de datos para desarrollo local.

#### Instalar Docker Compose:
```bash
# Ubuntu/Debian
sudo apt install docker-compose

# O usando snap
sudo snap install docker
```

#### Iniciar la base de datos:
```bash
# Iniciar contenedores
docker-compose up -d

# Verificar que esté funcionando
docker-compose ps

# Ver logs si hay problemas
docker-compose logs db
```

#### Configurar la aplicación:
```bash
# Generar esquema de base de datos
npm run db:generate

# Ejecutar migraciones
npm run db:migrate

# Iniciar aplicación
npm run dev
```

### Opción 2: MySQL Local

Si prefieres instalar MySQL localmente:

#### Instalar MySQL:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# Iniciar servicio
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### Configurar MySQL:
```bash
# Ejecutar configuración segura
sudo mysql_secure_installation

# Conectar como root
sudo mysql -u root -p

# Crear base de datos y usuario
CREATE DATABASE church_administration;
CREATE USER 'root'@'localhost' IDENTIFIED BY 'rootpassword';
GRANT ALL PRIVILEGES ON church_administration.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Actualizar .env:
```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=rootpassword
DB_ROOT_PASSWORD=rootpassword
DB_NAME=church_administration
DB_PORT=3306
```

## Verificar Conexión

Usa el script de prueba incluido:

```bash
node scripts/test-db-connection.js
```

### Salida Esperada:
```
🔍 Testing database connection...
📋 Connection config:
   Host: 127.0.0.1
   Port: 3306
   User: root
   Password: ***
   Database: church_administration

✅ Database connection successful!
📊 Connected to database: church_administration
🔌 Connection closed successfully
```

## Solución de Problemas

### Error: ECONNREFUSED
- **Causa**: MySQL no está ejecutándose
- **Solución**: Iniciar MySQL o Docker Compose

### Error: Access denied
- **Causa**: Credenciales incorrectas
- **Solución**: Verificar usuario/contraseña en .env

### Error: Unknown database
- **Causa**: Base de datos no existe
- **Solución**: Crear la base de datos manualmente

## Comandos Útiles

```bash
# Drizzle ORM
pnpm run db:generate    # Generar migraciones
pnpm run db:push        # Aplicar cambios al esquema
pnpm run db:studio      # Abrir interfaz visual

# Docker
docker-compose up -d   # Iniciar en background
docker-compose down    # Detener contenedores
docker-compose logs    # Ver logs

# MySQL directo
mysql -u root -p -h 127.0.0.1 -P 3306 church_administration
```

## Configuración de Producción

Para producción, considera:

1. **Usar variables de entorno seguras**
2. **Configurar SSL/TLS**
3. **Usar usuarios con permisos limitados**
4. **Configurar backups automáticos**

```env
# Ejemplo para producción
DB_HOST=your-production-host
DB_USER=app_user
DB_PASSWORD=secure_random_password
DB_ROOT_PASSWORD=different_secure_password
DB_NAME=church_administration_prod
DB_PORT=3306
```

### Error: Another process with pid XX is using unix socket file
- Causa: Quedó un archivo de socket/lock obsoleto de MySQL dentro del contenedor.
- Solución:
  1) A partir de esta versión, docker-compose usa la imagen oficial `mysql:8.0` y monta `/var/run/mysqld` como `tmpfs`, evitando que el socket persista.
  2) Si el problema persiste por contenedores antiguos, limpia y recrea:
     ```bash
     docker-compose down
     docker-compose rm -f
     docker volume rm administracion-iglesia_mysql_data || true
     docker-compose up -d
     ```
  3) Alternativamente, elimina manualmente el socket dentro del contenedor antiguo si aún existe.
