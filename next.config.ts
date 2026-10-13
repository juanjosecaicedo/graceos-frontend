/** @type {import('next').NextConfig} */
const nextConfig: import('next').NextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    experimental: {
        optimizePackageImports: ['lucide-react', 'date-fns', 'recharts', 'lodash-es'],
        agentUpgrade: 'latest',
    },
    images: {
        unoptimized: true,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
    },
    output: "standalone",
    env: {
        APP_FOUNDER: "GraceOS",
        APP_WEBSITE_URL: "https://graceos.app/",
    },
}

export default nextConfig
