import { NextRequest, NextResponse } from "next/server";

// GET - Obtener configuración por nombre
export async function GET(
  request: NextRequest,
  { params }: { params: { name: string } }
) {
  try {
    const { name } = params;

    if (!name) {
      return NextResponse.json(
        { error: "Nombre requerido" },
        { status: 400 }
      );
    }

    return NextResponse.json({})

  } catch (error) {
    console.error("Error fetching configuration by name:", error);
    return NextResponse.json(
      { error: "Error al obtener la configuración" },
      { status: 500 }
    );
  }
}