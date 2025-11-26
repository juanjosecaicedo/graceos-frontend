# Sistema de Cron Jobs - Administración Iglesia

Sistema completo de cron jobs usando BullMQ Repeatable Jobs para automatizar tareas programadas.

## 📋 Descripción

Este sistema permite ejecutar tareas programadas de forma automática y confiable usando BullMQ. Los cron jobs son persistentes (sobreviven reinicios) y escalables.

## 🚀 Inicio Rápido

### 1. Configurar Cron Jobs

```bash
pnpm cron:setup
```

Este comando configura todos los cron jobs definidos en la aplicación.

### 2. Iniciar el Worker

```bash
pnpm cron:worker
```

El worker debe estar corriendo para que los cron jobs se ejecuten. Puedes ejecutarlo en una terminal separada o como un servicio.

## 📅 Cron Jobs Disponibles

### Service Reminders (Recordatorios de Servicios)

- **Nombre**: `send-service-reminders`
- **Schedule**: Diario a las 10:00 AM (`0 10 * * *`)
- **Descripción**: Envía recordatorios por email a los miembros de cada iglesia sobre los servicios del día siguiente

**Funcionamiento**:

1. Se ejecuta todos los días a las 10:00 AM
2. Busca servicios programados para el día siguiente
3. Por cada servicio, obtiene los miembros activos de la iglesia
4. Envía emails usando la plantilla configurada en la iglesia
5. Los emails se encolan en `emailQueue` para envío asíncrono

## 🔧 API Endpoints

### POST `/api/cron/setup`

Configura o reconfigura todos los cron jobs.

**Uso**:

```bash
curl -X POST http://localhost:3000/api/cron/setup
```

**Respuesta**:

```json
{
  "success": true,
  "message": "Cron jobs configured successfully",
  "jobs": [
    {
      "name": "send-service-reminders",
      "pattern": "0 10 * * *",
      "nextRun": "2025-11-26T15:00:00.000Z"
    }
  ]
}
```

### GET `/api/cron/status`

Obtiene el estado de todos los cron jobs y la cola.

**Uso**:

```bash
curl http://localhost:3000/api/cron/status
```

**Respuesta**:

```json
{
  "success": true,
  "cronJobs": [
    {
      "name": "send-service-reminders",
      "pattern": "0 10 * * *",
      "nextRun": "2025-11-26T15:00:00.000Z",
      "nextRunRelative": "in 2 hours"
    }
  ],
  "queueStatus": {
    "waiting": 0,
    "active": 0,
    "completed": 5,
    "failed": 0,
    "delayed": 1
  },
  "recentJobs": [...],
  "failedJobs": [...]
}
```

### POST `/api/cron/trigger`

Ejecuta manualmente un cron job (útil para testing).

**Uso**:

```bash
curl -X POST http://localhost:3000/api/cron/trigger \
  -H "Content-Type: application/json" \
  -d '{"jobName": "send-service-reminders"}'
```

**Respuesta**:

```json
{
  "success": true,
  "message": "Job send-service-reminders triggered successfully",
  "jobId": "12345"
}
```

## 🛠️ Agregar Nuevos Cron Jobs

### 1. Crear el Job Handler

Crea un archivo en `src/services/cron/jobs/`:

```typescript
// src/services/cron/jobs/myNewJob.ts
import { Job } from "bullmq";
import { CronJobData } from "../cronQueue";

export async function myNewJobHandler(job: Job<CronJobData>): Promise<void> {
  console.log("[MyNewJob] Starting...");

  try {
    // Tu lógica aquí
    await doSomething();

    console.log("[MyNewJob] Completed successfully");
  } catch (error) {
    console.error("[MyNewJob] Failed:", error);
    throw error;
  }
}

export const myNewJobConfig = {
  name: "my-new-job" as const,
  pattern: "0 0 * * *", // Diario a medianoche
  description: "Description of what this job does",
};
```

### 2. Registrar el Handler

Edita `scripts/cron-worker.ts`:

```typescript
import { myNewJobHandler } from "@/services/cron/jobs/myNewJob";

// En la función main:
cronWorker.registerHandler("my-new-job", myNewJobHandler);
```

### 3. Agregar el Job Type

Edita `src/services/cron/cronQueue.ts`:

```typescript
export type CronJobType =
  | "send-service-reminders"
  | "send-birthday-emails"
  | "cleanup-old-data"
  | "my-new-job"; // Agregar aquí
```

### 4. Configurar el Job

Edita `scripts/setup-cron-jobs.ts`:

```typescript
import { myNewJobConfig } from "@/services/cron/jobs/myNewJob";

// En la función main:
await cronQueue.addCronJob({
  name: myNewJobConfig.name,
  pattern: myNewJobConfig.pattern,
});
```

### 5. Ejecutar Setup

```bash
pnpm cron:setup
```

## 📝 Patrones de Cron

Ejemplos de patrones cron comunes:

```
0 10 * * *      # Diario a las 10:00 AM
0 */6 * * *     # Cada 6 horas
0 0 * * 0       # Cada domingo a medianoche
0 9 * * 1-5     # Lunes a viernes a las 9:00 AM
*/15 * * * *    # Cada 15 minutos
0 0 1 * *       # Primer día de cada mes a medianoche
```

## 🔍 Monitoreo y Debugging

### Ver Logs del Worker

```bash
pnpm cron:worker
```

Los logs mostrarán:

- ✅ Jobs completados exitosamente
- ❌ Jobs que fallaron
- ⚙️ Jobs en ejecución
- ⏳ Jobs en espera

### Ver Estado de la Cola

```bash
curl http://localhost:3000/api/cron/status | jq
```

### Ejecutar Job Manualmente

```bash
curl -X POST http://localhost:3000/api/cron/trigger \
  -H "Content-Type: application/json" \
  -d '{"jobName": "send-service-reminders"}'
```

## 🏗️ Arquitectura

```
src/
├── services/
│   └── cron/
│       ├── cronQueue.ts          # Queue manager para cron jobs
│       ├── cronWorker.ts         # Worker que procesa los jobs
│       └── jobs/
│           └── sendServiceReminders.ts  # Job específico
├── modules/
│   └── services/
│       └── services/
│           └── serviceNotificationService.ts  # Lógica de negocio
└── app/
    └── api/
        └── cron/
            ├── setup/route.ts    # Configurar cron jobs
            ├── status/route.ts   # Ver estado
            └── trigger/route.ts  # Ejecutar manualmente

scripts/
├── cron-worker.ts           # Iniciar worker
└── setup-cron-jobs.ts       # Configurar jobs
```

## ⚙️ Configuración de Producción

### Opción 1: Process Manager (PM2)

```bash
# Instalar PM2
npm install -g pm2

# Iniciar worker
pm2 start "pnpm cron:worker" --name cron-worker

# Ver logs
pm2 logs cron-worker

# Reiniciar
pm2 restart cron-worker
```

### Opción 2: Systemd Service

Crear `/etc/systemd/system/cron-worker.service`:

```ini
[Unit]
Description=Cron Worker for Administracion Iglesia
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/administracion-iglesia
ExecStart=/usr/bin/pnpm cron:worker
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Luego:

```bash
sudo systemctl enable cron-worker
sudo systemctl start cron-worker
sudo systemctl status cron-worker
```

### Opción 3: Docker

```dockerfile
# En tu Dockerfile, agregar un servicio adicional
FROM node:20-alpine AS cron-worker

WORKDIR /app
COPY . .
RUN pnpm install

CMD ["pnpm", "cron:worker"]
```

## 🔒 Seguridad

- Los endpoints de cron deberían estar protegidos con autenticación en producción
- Considera agregar un API key o token para los endpoints `/api/cron/*`
- Limita el acceso a estos endpoints solo a administradores

## 📚 Referencias

- [BullMQ Documentation](https://docs.bullmq.io/)
- [Cron Pattern Reference](https://crontab.guru/)
- [Redis Documentation](https://redis.io/docs/)
