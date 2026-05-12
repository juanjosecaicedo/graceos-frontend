/** @type {import('next').NextConfig} */
const nextConfig: import('next').NextConfig = {
    typescript: {
        ignoreBuildErrors: true,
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
}

export default nextConfig
