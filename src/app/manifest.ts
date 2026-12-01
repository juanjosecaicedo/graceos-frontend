import type { MetadataRoute } from "next"

const appName = process.env.NEXT_APP_NAME || "GraceOS"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${appName} — Sistema de Administración de Iglesia`,
    short_name: appName,
    description: "Sistema completo para la gestión de iglesias y redes celulares",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#008236",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
