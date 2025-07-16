import { NextRequest, NextResponse } from "next/server";
import { coreConfigDataService } from "@/services/coreConfigDataService";
import { z } from "zod";

const getNamesSchema = z.object({
  names: z.array(z.string().min(1)),
});

// POST - Obtener múltiples configuraciones por nombres
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { names } = getNamesSchema.parse(body);
    
    const configs = await coreConfigDataService.getMultipleByNames(names);
    
    return NextResponse.json(configs);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.errors },
        { status: 400 }
      );
    }
    
    console.error("Error fetching configurations by names:", error);
    return NextResponse.json(
      { error: "Error al obtener las configuraciones" },
      { status: 500 }
    );
  }
}