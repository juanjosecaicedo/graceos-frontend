# Despliegue con Dockerfile - Cron Jobs Incluidos

## 🚀 Configuración Actual

Tu `Dockerfile` ahora ejecuta **dos procesos** en el mismo contenedor usando **PM2**:

1. **Next.js App** (puerto 3000)
2. **Cron Worker** (proceso en background)

## 📦 Archivos Modificados

### 1. `Dockerfile`

- ✅ Instala PM2 globalmente
- ✅ Copia archivos necesarios para el cron worker (`scripts/`, `src/`)
- ✅ Crea directorio de logs
- ✅ Usa PM2 para gestionar ambos procesos

### 2. `ecosystem.config.js` (nuevo)

Configuración de PM2 con dos aplicaciones:

- **nextjs-app**: Ejecuta Next.js
- **cron-worker**: Ejecuta el worker de cron jobs

## 🔧 Cómo Desplegar

### Build de la Imagen

```bash
docker build -t administracion-iglesia:latest .
```

### Ejecutar el Contenedor

```bash
docker run -d \
  --name administracion-iglesia \
  -p 3000:3000 \
  -e DATABASE_URL="mysql://user:pass@host:3306/db" \
  -e REDIS_HOST="your-redis-host" \
  -e REDIS_PORT="6379" \
  -e SMTP_HOST="smtp.gmail.com" \
  -e SMTP_PORT="587" \
  -e SMTP_USER="your-email@gmail.com" \
  -e SMTP_PASS="your-password" \
  administracion-iglesia:latest
```

### Con Docker Compose (Simplificado)

```yaml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_HOST=${REDIS_HOST}
      - REDIS_PORT=${REDIS_PORT}
      - SMTP_HOST=${SMTP_HOST}
      - SMTP_PORT=${SMTP_PORT}
      - SMTP_USER=${SMTP_USER}
      - SMTP_PASS=${SMTP_PASS}
    restart: unless-stopped
```

## 📊 Verificación

### Ver Logs de Ambos Procesos

```bash
# Entrar al contenedor
docker exec -it administracion-iglesia sh

# Ver estado de PM2
pm2 status

# Ver logs de Next.js
pm2 logs nextjs-app

# Ver logs del cron worker
pm2 logs cron-worker

# Ver todos los logs
pm2 logs
```

### Verificar que Ambos Procesos Están Corriendo

```bash
docker exec administracion-iglesia pm2 list
```

**Salida esperada**:

```
┌─────┬──────────────┬─────────┬─────────┬──────────┐
│ id  │ name         │ status  │ restart │ uptime   │
├─────┼──────────────┼─────────┼─────────┼──────────┤
│ 0   │ nextjs-app   │ online  │ 0       │ 5m       │
│ 1   │ cron-worker  │ online  │ 0       │ 5m       │
└─────┴──────────────┴─────────┴─────────┴──────────┘
```

### Configurar Cron Jobs (Primera Vez)

```bash
# Desde fuera del contenedor
curl -X POST http://localhost:3000/api/cron/setup

# O desde dentro
docker exec administracion-iglesia curl -X POST http://localhost:3000/api/cron/setup
```

### Verificar Estado de Cron Jobs

```bash
curl http://localhost:3000/api/cron/status
```

## 🔄 Reiniciar Procesos

### Reiniciar Solo el Cron Worker

```bash
docker exec administracion-iglesia pm2 restart cron-worker
```

### Reiniciar Solo Next.js

```bash
docker exec administracion-iglesia pm2 restart nextjs-app
```

### Reiniciar Ambos

```bash
docker exec administracion-iglesia pm2 restart all
```

## 📝 Logs

Los logs se guardan en `/app/logs/` dentro del contenedor:

- `app-out.log` - Logs de Next.js
- `app-error.log` - Errores de Next.js
- `cron-out.log` - Logs del cron worker
- `cron-error.log` - Errores del cron worker

### Ver Logs en Tiempo Real

```bash
# Logs de PM2 (ambos procesos)
docker exec administracion-iglesia pm2 logs

# Solo cron worker
docker exec administracion-iglesia pm2 logs cron-worker --lines 100

# Solo Next.js
docker exec administracion-iglesia pm2 logs nextjs-app --lines 100
```

### Exportar Logs

```bash
# Copiar logs del contenedor
docker cp administracion-iglesia:/app/logs ./logs
```

## 🐛 Troubleshooting

### El Cron Worker No Inicia

**Verificar estado**:

```bash
docker exec administracion-iglesia pm2 status
```

**Ver logs de error**:

```bash
docker exec administracion-iglesia pm2 logs cron-worker --err
```

**Reiniciar**:

```bash
docker exec administracion-iglesia pm2 restart cron-worker
```

### Cron Jobs No Se Ejecutan

**Verificar configuración**:

```bash
curl http://localhost:3000/api/cron/status
```

**Configurar manualmente**:

```bash
curl -X POST http://localhost:3000/api/cron/setup
```

**Ver logs del worker**:

```bash
docker exec administracion-iglesia pm2 logs cron-worker
```

### PM2 No Responde

**Reiniciar el contenedor**:

```bash
docker restart administracion-iglesia
```

## 🎯 Ventajas de Esta Configuración

✅ **Un Solo Contenedor**: Más fácil de desplegar
✅ **PM2 Gestiona Procesos**: Auto-restart si falla
✅ **Logs Centralizados**: Todos los logs en un lugar
✅ **Fácil Monitoreo**: `pm2 status` muestra todo
✅ **Sin Orquestación Extra**: No necesitas Docker Compose

## ⚠️ Consideraciones

- **Recursos**: Ambos procesos comparten CPU/RAM del contenedor
- **Escalabilidad**: Si necesitas escalar, considera contenedores separados
- **Monitoreo**: PM2 reinicia procesos automáticamente (max 10 veces)

## 🚀 Despliegue en Producción

### Con Variables de Entorno

```bash
docker run -d \
  --name administracion-iglesia \
  -p 3000:3000 \
  --env-file .env \
  --restart unless-stopped \
  administracion-iglesia:latest
```

### Verificar Después del Despliegue

```bash
# 1. Verificar que el contenedor está corriendo
docker ps | grep administracion-iglesia

# 2. Verificar procesos PM2
docker exec administracion-iglesia pm2 list

# 3. Configurar cron jobs
curl -X POST http://your-domain.com/api/cron/setup

# 4. Verificar estado
curl http://your-domain.com/api/cron/status

# 5. Ver logs
docker logs -f administracion-iglesia
```

## 📊 Monitoreo Continuo

### Script de Monitoreo

```bash
#!/bin/bash
# monitor.sh

while true; do
  echo "=== $(date) ==="
  docker exec administracion-iglesia pm2 list
  echo ""
  sleep 60
done
```

### Alertas

Configura alertas si algún proceso falla:

```bash
# Verificar estado cada minuto
*/1 * * * * docker exec administracion-iglesia pm2 list | grep -q "errored" && echo "PM2 process failed!" | mail -s "Alert" admin@example.com
```

## 🎉 Resumen

Tu aplicación ahora ejecuta **automáticamente** tanto Next.js como el cron worker en un solo contenedor usando PM2.

**Para desplegar**:

1. `docker build -t administracion-iglesia:latest .`
2. `docker run -d -p 3000:3000 --env-file .env administracion-iglesia:latest`
3. `curl -X POST http://localhost:3000/api/cron/setup`
4. ¡Listo! 🚀

Ambos procesos se gestionan automáticamente y se reinician si fallan.
