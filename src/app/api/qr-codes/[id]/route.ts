import { type NextRequest, NextResponse } from "next/server"

// Mock data - en producción esto vendría de la base de datos
const mockQRCodes = [
  {
    id: 1,
    name: "Sitio Web Iglesia",
    description: "QR para el sitio web principal",
    content: "https://iglesia.com",
    type: "url",
    scanCount: 245,
    isActive: true,
    createdAt: "2024-01-15T08:00:00Z",
  },
]

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    console.log(`🔍 GET /api/qr-codes/${id} - Fetching QR code`)

    const qrCode = mockQRCodes.find((qr) => qr.id === id)

    if (!qrCode) {
      return NextResponse.json({ success: false, error: "QR code no encontrado" }, { status: 404 })
    }

    console.log("✅ QR code found:", qrCode.name)

    return NextResponse.json({
      success: true,
      data: qrCode,
    })
  } catch (error) {
    console.error("❌ Error fetching QR code:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    console.log(`📝 PUT /api/qr-codes/${id} - Updating QR code`)

    const qrIndex = mockQRCodes.findIndex((qr) => qr.id === id)

    if (qrIndex === -1) {
      return NextResponse.json({ success: false, error: "QR code no encontrado" }, { status: 404 })
    }

    // Actualizar QR code
    const updatedQRCode = {
      ...mockQRCodes[qrIndex],
      ...body,
      id, // Mantener el ID original
      updatedAt: new Date().toISOString(),
    }

    mockQRCodes[qrIndex] = updatedQRCode

    console.log("✅ QR code updated successfully:", updatedQRCode.name)

    return NextResponse.json({
      success: true,
      message: "QR code actualizado exitosamente",
      data: updatedQRCode,
    })
  } catch (error) {
    console.error("❌ Error updating QR code:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    console.log(`🗑️ DELETE /api/qr-codes/${id} - Deleting QR code`)

    const qrIndex = mockQRCodes.findIndex((qr) => qr.id === id)

    if (qrIndex === -1) {
      return NextResponse.json({ success: false, error: "QR code no encontrado" }, { status: 404 })
    }

    const deletedQRCode = mockQRCodes.splice(qrIndex, 1)[0]

    console.log("✅ QR code deleted successfully:", deletedQRCode.name)

    return NextResponse.json({
      success: true,
      message: "QR code eliminado exitosamente",
      data: deletedQRCode,
    })
  } catch (error) {
    console.error("❌ Error deleting QR code:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

// Endpoint para incrementar contador de escaneos
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    console.log(`📊 PATCH /api/qr-codes/${id} - Updating scan count`)

    if (body.action !== "scan") {
      return NextResponse.json({ success: false, error: "Acción no válida" }, { status: 400 })
    }

    const qrIndex = mockQRCodes.findIndex((qr) => qr.id === id)

    if (qrIndex === -1) {
      return NextResponse.json({ success: false, error: "QR code no encontrado" }, { status: 404 })
    }

    // Incrementar contador de escaneos
    mockQRCodes[qrIndex].scanCount += 1
    mockQRCodes[qrIndex].updatedAt = new Date().toISOString()

    console.log(`✅ Scan count updated: ${mockQRCodes[qrIndex].scanCount}`)

    return NextResponse.json({
      success: true,
      message: "Escaneo registrado exitosamente",
      data: {
        scanCount: mockQRCodes[qrIndex].scanCount,
      },
    })
  } catch (error) {
    console.error("❌ Error updating scan count:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
