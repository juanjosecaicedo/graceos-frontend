#!/bin/bash

# Script para inicializar cron jobs en producción
# Este script se ejecuta después de que los contenedores estén corriendo

echo "🚀 Configurando cron jobs..."

# Esperar a que la aplicación esté lista
echo "⏳ Esperando a que la aplicación esté lista..."
sleep 10

# Configurar cron jobs usando el API
echo "📝 Configurando cron jobs via API..."
curl -X POST http://app:3000/api/cron/setup \
  -H "Content-Type: application/json" \
  || echo "⚠️  No se pudo configurar via API, el worker los configurará automáticamente"

echo "✅ Configuración completada"
