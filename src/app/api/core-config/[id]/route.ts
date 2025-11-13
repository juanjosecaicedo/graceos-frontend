import {NextRequest, NextResponse} from "next/server";
import {coreConfigDataService} from "@/services/coreConfigDataService";
import {z} from "zod";

const updateConfigSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  value: z.string().min(1).optional(),
});

export async function GET(
  request: NextRequest,
  {params}: { params: Promise<{ id: string }> }
) {
  try {
    const {id: ID} = await params;
    const id = parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        {error: "ID inválido"},
        {status: 400}
      );
    }

    const config = await coreConfigDataService.getById(id);

    if (!config || config.length === 0) {
      return NextResponse.json(
        {error: "Configuración no encontrada"},
        {status: 404}
      );
    }

    return NextResponse.json(config[0]);
  } catch (error) {
    console.error("Error fetching core config data:", error);
    return NextResponse.json(
      {error: "Error interno del servidor"},
      {status: 500}
    );
  }
}

export async function PUT(
  request: NextRequest,
  {params}: { params: Promise<{ id: string }> }
) {
  try {
    const {id: ID} = await params;
    const id = Number.parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        {error: "ID inválido"},
        {status: 400}
      );
    }

    const body = await request.json();
    const validatedData = updateConfigSchema.parse(body);

    const result = await coreConfigDataService.update(id, validatedData);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {error: "Datos de entrada inválidos", details: error.errors},
        {status: 400}
      );
    }

    console.error("Error updating core config data:", error);
    return NextResponse.json(
      {error: "Error interno del servidor"},
      {status: 500}
    );
  }
}

export async function DELETE(
  request: NextRequest,
  {params}: { params: Promise<{ id: string }> }
) {
  try {
    const {id: ID} = await params;
    const id = parseInt(ID);

    if (isNaN(id)) {
      return NextResponse.json(
        {error: "ID inválido"},
        {status: 400}
      );
    }

    await coreConfigDataService.delete(id);

    return NextResponse.json({message: "Configuración eliminada exitosamente"});
  } catch (error) {
    console.error("Error deleting core config data:", error);
    return NextResponse.json(
      {error: "Error interno del servidor"},
      {status: 500}
    );
  }
}