import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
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
  env: {
    APP_FOUNDER: "GraceOS",
    APP_WEBSITE_URL: "https://graceos.app/",
  },
};

export default nextConfig;
