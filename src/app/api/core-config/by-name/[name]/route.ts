import { NextRequest, NextResponse } from "next/server";
import { coreConfigDataService } from "@/services/coreConfigDataService";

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
    
    const value = await coreConfigDataService.getByName(decodeURIComponent(name));
    
    if (value === null) {
      return NextResponse.json(
        { error: "Configuración no encontrada" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ name: decodeURIComponent(name), value });
  } catch (error) {
    console.error("Error fetching configuration by name:", error);
    return NextResponse.json(
      { error: "Error al obtener la configuración" },
      { status: 500 }
    );
  }
}