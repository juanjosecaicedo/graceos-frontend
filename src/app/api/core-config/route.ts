import { NextRequest, NextResponse } from "next/server";
import { coreConfigDataService } from "@/services/coreConfigDataService";
import { z } from "zod";

const createConfigSchema = z.object({
  name: z.string().min(1).max(150),
  value: z.string().min(1),
});

const bulkCreateConfigSchema = z.array(z.object({
  name: z.string().min(1).max(150),
  value: z.string().min(1),
}));

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const perPage = parseInt(searchParams.get("perPage") || "10");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortDirection = searchParams.get("sortDirection") || "desc";

    const filters = { search };
    const sortOptions = { field: sortBy, direction: sortDirection };

    const result = await coreConfigDataService.getAll(page, perPage, filters, sortOptions);

    return NextResponse.json(result);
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
      const validatedData = bulkCreateConfigSchema.parse(body);
      const result = await coreConfigDataService.bulkCreateOrUpdate(validatedData);
      return NextResponse.json(result, { status: 201 });
    }

    // Single configuration creation
    const validatedData = createConfigSchema.parse(body);
    const result = await coreConfigDataService.createOrUpdate(
      validatedData.name,
      validatedData.value
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos de entrada inválidos", details: error.errors },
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