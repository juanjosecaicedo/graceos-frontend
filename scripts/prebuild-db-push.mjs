#!/usr/bin/env node
/*
  Gated Drizzle push for prebuild.
  - If SKIP_DB_PUSH is set to a truthy value, skip and exit 0.
  - Otherwise, run `pnpm run db:push` and propagate its exit code.
*/

import { execSync } from 'node:child_process'

const shouldSkip = String(process.env.SKIP_DB_PUSH || '').toLowerCase().trim()
if (shouldSkip && shouldSkip !== 'false' && shouldSkip !== '0') {
  console.log('[prebuild] SKIP_DB_PUSH is set. Skipping drizzle push during build.')
  process.exit(0)
}

try {
  console.log('[prebuild] Running `pnpm run db:push`...')
  execSync('pnpm run db:push', { stdio: 'inherit' })
  console.log('[prebuild] Drizzle push completed successfully.')
} catch (err) {
  console.error('[prebuild] Drizzle push failed.', err?.message || err)
  process.exitCode = 1
}