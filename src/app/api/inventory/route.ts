import { NextRequest, NextResponse } from "next/server";
import { InventoryService as service } from "@/services/inventoryService"
import { inventoryQuerySchema, inventorySchema } from "@/lib/validations";
import { HTTP_STATUS } from "@/lib/http-status";
import { parseDate } from "@/lib/utils";
import { requireApiAccess } from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVENTORY");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url)

    const query = Object.fromEntries(searchParams.entries())
    const result = inventoryQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      });
    }

    const { page, perPage, search, name, condition, location, category, churchId } = result.data
    let filters: Record<string, any> = {};
    if (search) filters.search = search
    if (name) filters.name = name
    if (condition) filters.condition = condition
    if (location) filters.location = location
    if (category) filters.category = category

    if (churchId) {
      filters.churchIds = [churchId]
    } else {
      const { filters: scopedFilters } = await service.withChurchScope(request, filters)
      filters = scopedFilters;
    }

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    });
  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "INVENTORY");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body.acquisitionDate) {
      body.acquisitionDate = parseDate(body.acquisitionDate)
    }

    const result = inventorySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format()
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const formattedData = {
      ...result.data,
      acquisitionValue: Number.parseFloat(result.data.acquisitionValue)
    };

    const inventory = await service.store(formattedData, { request, userId: (auth as any).userId })
    return NextResponse.json({
      data: inventory
    }, {
      status: HTTP_STATUS.CREATED
    });

  } catch (e) {
    return NextResponse.json({
      error: e
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}
