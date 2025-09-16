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
    webpack: (config, {dev, isServer}) => {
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
}

module.exports = nextConfig