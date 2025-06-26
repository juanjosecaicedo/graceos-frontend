import { type NextRequest, NextResponse } from "next/server"

// Datos de ejemplo para QR codes
const mockQRCodes = [
  {
    id: 1,
    name: "Sitio Web Iglesia",
    description: "QR para el sitio web principal",
    content: "https://iglesia.com",
    type: "url",
    size: 300,
    errorCorrectionLevel: "M",
    foregroundColor: "#1a365d",
    backgroundColor: "#ffffff",
    hasLogo: true,
    logoUrl: "https://iglesia.com/logo.png",
    logoSize: 60,
    dotStyle: "square",
    cornerStyle: "square",
    hasFrame: false,
    frameStyle: "none",
    frameText: "",
    frameColor: "#000000",
    hasGradient: false,
    gradientType: "linear",
    gradientDirection: "to-right",
    gradientStartColor: "#000000",
    gradientEndColor: "#666666",
    category: "marketing",
    tags: ["sitio web", "principal"],
    scanCount: 245,
    lastScanned: "2024-01-20T10:30:00Z",
    isActive: true,
    expiresAt: null,
    createdBy: "admin@iglesia.com",
    createdAt: "2024-01-15T08:00:00Z",
    updatedAt: "2024-01-20T10:30:00Z",
  },
  {
    id: 2,
    name: "Contacto Pastor",
    description: "Información de contacto del pastor",
    content:
      "BEGIN:VCARD\nVERSION:3.0\nFN:Pastor Juan Pérez\nORG:Iglesia Central\nTEL:+1234567890\nEMAIL:pastor@iglesia.com\nEND:VCARD",
    type: "vcard",
    size: 250,
    errorCorrectionLevel: "M",
    foregroundColor: "#2d3748",
    backgroundColor: "#f7fafc",
    hasLogo: false,
    logoUrl: "",
    logoSize: 60,
    dotStyle: "rounded",
    cornerStyle: "rounded",
    hasFrame: true,
    frameStyle: "simple",
    frameText: "Contacto Pastor",
    frameColor: "#2d3748",
    hasGradient: false,
    gradientType: "linear",
    gradientDirection: "to-right",
    gradientStartColor: "#2d3748",
    gradientEndColor: "#4a5568",
    category: "contact",
    tags: ["pastor", "contacto", "vcard"],
    scanCount: 89,
    lastScanned: "2024-01-22T15:45:00Z",
    isActive: true,
    expiresAt: null,
    createdBy: "admin@iglesia.com",
    createdAt: "2024-01-20T09:15:00Z",
    updatedAt: "2024-01-22T15:45:00Z",
  },
  {
    id: 3,
    name: "WiFi Iglesia",
    description: "Acceso a la red WiFi",
    content: "WIFI:T:WPA;S:IglesiaWiFi;P:password123;H:false;;",
    type: "wifi",
    size: 200,
    errorCorrectionLevel: "L",
    foregroundColor: "#2b6cb0",
    backgroundColor: "#ebf8ff",
    hasLogo: false,
    logoUrl: "",
    logoSize: 60,
    dotStyle: "dots",
    cornerStyle: "square",
    hasFrame: false,
    frameStyle: "none",
    frameText: "",
    frameColor: "#000000",
    hasGradient: true,
    gradientType: "linear",
    gradientDirection: "to-bottom",
    gradientStartColor: "#2b6cb0",
    gradientEndColor: "#3182ce",
    category: "general",
    tags: ["wifi", "acceso", "red"],
    scanCount: 156,
    lastScanned: "2024-01-25T12:20:00Z",
    isActive: true,
    expiresAt: null,
    createdBy: "admin@iglesia.com",
    createdAt: "2024-01-25T08:30:00Z",
    updatedAt: "2024-01-25T12:20:00Z",
  },
]

export async function GET(request: NextRequest) {
  try {
    console.log("🔍 GET /api/qr-codes - Fetching QR codes")

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const type = searchParams.get("type")
    const isActive = searchParams.get("isActive")

    let filteredQRCodes = [...mockQRCodes]

    // Filtrar por categoría
    if (category && category !== "all") {
      filteredQRCodes = filteredQRCodes.filter((qr) => qr.category === category)
    }

    // Filtrar por tipo
    if (type && type !== "all") {
      filteredQRCodes = filteredQRCodes.filter((qr) => qr.type === type)
    }

    // Filtrar por estado activo
    if (isActive !== null) {
      const activeFilter = isActive === "true"
      filteredQRCodes = filteredQRCodes.filter((qr) => qr.isActive === activeFilter)
    }

    console.log(`✅ Found ${filteredQRCodes.length} QR codes`)

    return NextResponse.json({
      success: true,
      data: filteredQRCodes,
      total: filteredQRCodes.length,
    })
  } catch (error) {
    console.error("❌ Error fetching QR codes:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("📝 POST /api/qr-codes - Creating new QR code")

    const body = await request.json()
    console.log("📋 QR code data:", body)

    // Validar datos requeridos
    if (!body.name || !body.content || !body.type) {
      return NextResponse.json({ success: false, error: "Nombre, contenido y tipo son requeridos" }, { status: 400 })
    }

    // Crear nuevo QR code
    const newQRCode = {
      id: Date.now(), // En producción, esto sería generado por la base de datos
      name: body.name,
      description: body.description || "",
      content: body.content,
      type: body.type,
      size: body.size || 300,
      errorCorrectionLevel: body.errorCorrectionLevel || "M",
      foregroundColor: body.foregroundColor || "#000000",
      backgroundColor: body.backgroundColor || "#FFFFFF",
      hasLogo: body.hasLogo || false,
      logoUrl: body.logoUrl || "",
      logoSize: body.logoSize || 60,
      dotStyle: body.dotStyle || "square",
      cornerStyle: body.cornerStyle || "square",
      hasFrame: body.hasFrame || false,
      frameStyle: body.frameStyle || "none",
      frameText: body.frameText || "",
      frameColor: body.frameColor || "#000000",
      hasGradient: body.hasGradient || false,
      gradientType: body.gradientType || "linear",
      gradientDirection: body.gradientDirection || "to-right",
      gradientStartColor: body.gradientStartColor || "#000000",
      gradientEndColor: body.gradientEndColor || "#666666",
      category: body.category || "general",
      tags: body.tags || [],
      scanCount: 0,
      lastScanned: null,
      isActive: body.isActive !== undefined ? body.isActive : true,
      expiresAt: body.expiresAt || null,
      createdBy: "admin@iglesia.com", // En producción, obtener del token JWT
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // En producción, aquí se guardaría en la base de datos
    mockQRCodes.unshift(newQRCode)

    console.log("✅ QR code created successfully:", newQRCode.id)

    return NextResponse.json({
      success: true,
      message: "QR code creado exitosamente",
      data: newQRCode,
    })
  } catch (error) {
    console.error("❌ Error creating QR code:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
