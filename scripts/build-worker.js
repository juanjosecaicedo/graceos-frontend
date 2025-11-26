const { build } = require('esbuild');

async function buildWorker() {
  console.log('🔨 Building cron worker...');

  try {
    await build({
      entryPoints: ['scripts/cron-worker.ts'],
      bundle: true,
      platform: 'node',
      target: 'node20',
      outfile: 'dist/cron-worker.js',
      format: 'cjs',
      packages: 'external', // Don't bundle node_modules
      sourcemap: true,
      minify: false,
      logLevel: 'info',
    });

    console.log('✅ Cron worker built successfully!');
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

buildWorker();
