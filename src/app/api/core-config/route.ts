import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createConfigSchema = z.object({
  name: z.string().min(1).max(150),
  value: z.string().min(1),
});

const bulkCreateConfigSchema = z.array(z.object({
  name: z.string().min(1).max(150),
  value: z.string().min(1),
}));

export async function GET() {
  try {
    return NextResponse.json({});
  } catch (error) {
    console.error("Error fetching core config data:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if it's a bulk operation
    if (Array.isArray(body)) {
      bulkCreateConfigSchema.parse(body);
      return NextResponse.json({}, { status: 201 });
    }

    // Single configuration creation
    createConfigSchema.parse(body);

    return NextResponse.json({}, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos de entrada inválidos", details: error },
        { status: 400 }
      );
    }

    console.error("Error creating core config data:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}