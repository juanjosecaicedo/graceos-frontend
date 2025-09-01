import {NextRequest, NextResponse} from "next/server";
import {getStatusMessage, HTTP_STATUS} from "@/lib/http-status";
import {incomeQuerySchema, campaignSchema} from "@/lib/validations";
import {DonationCampaignService as service} from "@/services/donationCampaignService";
import {parseDate} from "@/lib/utils";
import {requireApiAccess} from "@/lib/permissionManager";

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "FUNDRAISING_CAMPAIGNS");
  if (!auth.ok) return auth.response;
  try {
    const {searchParams} = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries());
    const result = incomeQuerySchema.safeParse(query);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const {page, perPage, search, memberId} = result.data
    const filters: Record<string, any> = {};
    if (search) filters.search = search;
    if (memberId) filters.memberId = memberId;
    const { filters: scopedFilters } = await service.withChurchScope(request, filters)

    const data = await service.index(page, perPage, scopedFilters)

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al obtener los campañas de donación",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "FUNDRAISING_CAMPAIGNS");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (body.startDate && body.endDate) {
      body.startDate = parseDate(body.startDate)
      body.endDate = parseDate(body.endDate)
    }

    const result = campaignSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const data = await service.store(result.data);
    return NextResponse.json({
      data
    }, {
      status: HTTP_STATUS.CREATED,
      statusText: getStatusMessage(HTTP_STATUS.CREATED)
    });
  } catch (e) {
    return NextResponse.json({
      error: "Error al crear el campaña de donación",
      details: e instanceof Error ? e.message : 'Error desconocido'
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    })
  }
}