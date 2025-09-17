#!/bin/sh
set -e

# Simple retry logic to wait for the DB and apply schema with drizzle-kit
RETRIES=${DRIZZLE_RETRIES:-20}
SLEEP_SECS=${DRIZZLE_RETRY_DELAY:-5}
COUNT=0

echo "[startup] Applying database schema with drizzle-kit (will retry up to $RETRIES times)"

until pnpm run db:push; do
  COUNT=$((COUNT + 1))
  if [ "$COUNT" -ge "$RETRIES" ]; then
    echo "[startup] Failed to push schema after $RETRIES attempts. Exiting."
    exit 1
  fi
  echo "[startup] Drizzle push failed. Waiting $SLEEP_SECS seconds before retry $COUNT/$RETRIES..."
  sleep "$SLEEP_SECS"
done

echo "[startup] Drizzle push succeeded. Starting Next.js..."
exec pnpm start
