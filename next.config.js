// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
    // Configuración para producción
    output: 'standalone',

    // Configuración de imágenes
    images: {
        unoptimized: true, // Para entornos sin optimización de imágenes
        domains: ['localhost'],
    },

    // Configuración experimental
    experimental: {
        serverComponentsExternalPackages: ['mysql2', 'bcrypt']
    },

    // Configuración para pnpm y Node.js modules
    transpilePackages: [],

    // Headers de seguridad
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block',
                    },
                ],
            },
        ]
    },

    // Configuración de Webpack para optimización
    webpack: (config, { dev, isServer }) => {
        // Configuraciones específicas para pnpm
        config.resolve.symlinks = false;

        if (!dev && !isServer) {
            config.cache = {
                type: 'filesystem',
                buildDependencies: {
                    config: [__filename],
                },
            }
        }
        return config
    },

    // Configuración TypeScript
    typescript: {
        // Durante el build de producción, ignorar errores de TypeScript
        // Solo en emergencias, mejor arreglar los errores
        ignoreBuildErrors: false,
    },

    // ESLint configuration
    eslint: {
        // Durante el build de producción, ignorar errores de ESLint
        // Solo en emergencias, mejor arreglar los errores
        ignoreDuringBuilds: false,
    },
}

module.exports = nextConfig