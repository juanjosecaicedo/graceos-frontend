import {NextRequest, NextResponse} from "next/server";
import {DonationCampaignsCategoryService as service} from "@/services/donationCampaignsCategoryService";
import {HTTP_STATUS} from "@/lib/http-status";
import {financeCategoriesQuerySchema, incomeCategorySchema} from "@/lib/validations";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "DONATIONS_CATEGORIES");
  if (!auth.ok) return auth.response;
  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())
    const result = financeCategoriesQuerySchema.safeParse(query)
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }
    const {page, perPage, search, visible} = result.data

    const filters: Record<string, any> = {}
    if (visible) filters.visible = visible === 'true'
    if (search) filters.search = search

    // console.log(filters)

    const data = await service.index(page, perPage, filters)
    return NextResponse.json(data, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener las categorías de donaciones",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }

}


export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "DONATIONS_CATEGORIES");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json()
    const result = incomeCategorySchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
      })
    }
    const data = service.store(result.data)
    return NextResponse.json({
      data,
    }, {
      status: HTTP_STATUS.CREATED,
    })
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear la categoría de donaciones",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    })
  }
}