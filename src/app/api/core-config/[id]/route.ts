import { NextRequest, NextResponse } from "next/server";
import { config, z } from "zod";

const updateConfigSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  value: z.string().min(1).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ID } = await params;
    const id = parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }




    return NextResponse.json({});
  } catch (error) {
    console.error("Error fetching core config data:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ID } = await params;
    const id = Number.parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = updateConfigSchema.parse(body);


    return NextResponse.json({});
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos de entrada inválidos", details: error },
        { status: 400 }
      );
    }

    console.error("Error updating core config data:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ID } = await params;
    const id = parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }


    return NextResponse.json({ message: "Configuración eliminada exitosamente" });
  } catch (error) {
    console.error("Error deleting core config data:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}