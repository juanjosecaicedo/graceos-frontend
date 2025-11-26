# Guía de Despliegue con Docker - Cron Jobs

## 🐳 Configuración de Docker para Cron Jobs

Esta guía explica cómo desplegar la aplicación con cron jobs usando Docker.

## 📁 Archivos Creados

- **`Dockerfile.cron`**: Dockerfile específico para el cron worker
- **`docker-compose.prod.yml`**: Configuración de producción completa
- **`scripts/init-cron-jobs.sh`**: Script de inicialización

## 🚀 Despliegue

### Desarrollo (con hot-reload)

```bash
# Iniciar todos los servicios
docker-compose up -d

# Ver logs del cron worker
docker-compose logs -f cron-worker

# Detener servicios
docker-compose down
```

### Producción

```bash
# Construir y iniciar servicios
docker-compose -f docker-compose.prod.yml up -d --build

# Configurar cron jobs (primera vez)
docker-compose -f docker-compose.prod.yml exec app pnpm cron:setup

# Ver logs
docker-compose -f docker-compose.prod.yml logs -f cron-worker

# Detener servicios
docker-compose -f docker-compose.prod.yml down
```

## 📊 Servicios en Docker Compose

### 1. **app** - Aplicación Next.js

- Puerto: 3000
- Depende de: MySQL, Redis

### 2. **mysql** - Base de Datos

- Puerto: 3306
- Volumen persistente: `mysql_data`

### 3. **redis** - Cache y Colas

- Puerto: 6379
- Volumen persistente: `redis_data`
- Usado por BullMQ para cron jobs

### 4. **cron-worker** - Worker de Cron Jobs

- **Sin puerto expuesto** (proceso en background)
- Depende de: MySQL, Redis
- Ejecuta: `pnpm cron:worker`
- **Auto-restart**: Se reinicia automáticamente si falla

## 🔧 Variables de Entorno

Crea un archivo `.env` con:

```env
# Database
DATABASE_URL=mysql://user:password@mysql:3306/database
DB_NAME=administracion_iglesia
DB_USER=admin
DB_PASSWORD=your_password
DB_PORT=3306

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourdomain.com

# App
APP_PORT=3000
NODE_ENV=production
```

## 📝 Comandos Útiles

### Ver estado de servicios

```bash
docker-compose ps
```

### Ver logs del cron worker

```bash
docker-compose logs -f cron-worker
```

### Ejecutar comando en el worker

```bash
docker-compose exec cron-worker pnpm cron:setup
```

### Reiniciar solo el cron worker

```bash
docker-compose restart cron-worker
```

### Ver logs de todos los servicios

```bash
docker-compose logs -f
```

## 🔍 Monitoreo

### Verificar que el worker está corriendo

```bash
docker-compose ps cron-worker
```

Debería mostrar `Up` en el estado.

### Ver logs en tiempo real

```bash
docker-compose logs -f cron-worker
```

Deberías ver:

```
🚀 Starting Cron Worker...
📝 Registering job handlers...
✅ All job handlers registered
✅ Cron Worker is running and listening for jobs...
```

### Verificar cron jobs configurados

```bash
# Desde el contenedor de la app
docker-compose exec app curl http://localhost:3000/api/cron/status
```

## 🐛 Troubleshooting

### El worker no inicia

**Verificar logs:**

```bash
docker-compose logs cron-worker
```

**Posibles causas:**

- Redis no está disponible
- Variables de entorno faltantes
- Error en el código

**Solución:**

```bash
# Reiniciar servicios en orden
docker-compose restart redis
docker-compose restart cron-worker
```

### Los cron jobs no se ejecutan

**Verificar que están configurados:**

```bash
docker-compose exec app curl http://localhost:3000/api/cron/status
```

**Configurar manualmente:**

```bash
docker-compose exec app curl -X POST http://localhost:3000/api/cron/setup
```

### Redis connection refused

**Verificar que Redis está corriendo:**

```bash
docker-compose ps redis
```

**Reiniciar Redis:**

```bash
docker-compose restart redis
docker-compose restart cron-worker
```

## 🔄 Actualización

Para actualizar el código:

```bash
# 1. Detener servicios
docker-compose down

# 2. Pull cambios
git pull

# 3. Reconstruir y reiniciar
docker-compose up -d --build

# 4. Verificar logs
docker-compose logs -f cron-worker
```

## 📦 Volúmenes

Los datos persisten en volúmenes Docker:

- **mysql_data**: Base de datos
- **redis_data**: Datos de Redis (incluye cron jobs configurados)
- **uploads**: Archivos subidos

Para hacer backup:

```bash
docker-compose exec mysql mysqldump -u root -p database > backup.sql
```

## 🎯 Checklist de Despliegue

- [ ] Crear archivo `.env` con todas las variables
- [ ] Construir imágenes: `docker-compose build`
- [ ] Iniciar servicios: `docker-compose up -d`
- [ ] Verificar que todos los servicios están `Up`: `docker-compose ps`
- [ ] Configurar cron jobs: `docker-compose exec app pnpm cron:setup`
- [ ] Verificar logs del worker: `docker-compose logs -f cron-worker`
- [ ] Verificar estado de cron jobs via UI: `http://localhost:3000/jobs`

## 🌐 Producción con Nginx

Si usas Nginx como reverse proxy:

```nginx
# /etc/nginx/sites-available/your-app
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Monitoreo con Logs

Para producción, considera usar:

- **Docker logs** con rotación
- **Sentry** para errores
- **Grafana + Prometheus** para métricas

Configurar log rotation:

```json
// /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

## 🎉 Resumen

Con esta configuración:

✅ El cron worker se ejecuta automáticamente en Docker
✅ Se reinicia automáticamente si falla
✅ Comparte la misma red y variables de entorno que la app
✅ Los cron jobs persisten en Redis
✅ Fácil de escalar y monitorear
