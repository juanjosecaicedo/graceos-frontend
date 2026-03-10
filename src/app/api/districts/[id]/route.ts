import {NextRequest, NextResponse} from "next/server";
import { handleApiError } from "@/lib/api-error-handler"
import {DistrictService as service} from "@/services/districtService"
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS} from "@/lib/http-status";
import {districtsSchema} from "@/lib/zod-validations";

export async function GET(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "DISTRICTS");
  if (!auth.ok) return auth.response;

  try {
    const p = await params
    const id = Number.parseInt(p.id)

    if (isNaN(id)) return NextResponse.json({
        error: "Invalid id",
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      }
    )

    const district = await service.show(id)
    return NextResponse.json(district, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}

export async function PUT(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "DISTRICTS");
  if (!auth.ok) return auth.response;

  try {
    const p = await params
    const id = Number.parseInt(p.id)

    const body = await request.json()
    const partialData = districtsSchema.partial()
    const result = partialData.safeParse(body);
    if (!result.success) {
      return NextResponse.json({
        error: result.error.format(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const district = await service.update(id, result.data, {request, userId: (auth as any).userId})
    return NextResponse.json(district[0], {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}

export async function DELETE(request: NextRequest, {params}: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAccess(request, "DISTRICTS");
  if (!auth.ok) return auth.response;

  try {
    const p = await params
    const id = Number.parseInt(p.id)

    const district = await service.destroy(id, {request, userId: (auth as any).userId})
    return NextResponse.json(district, {
      status: HTTP_STATUS.OK
    })
  } catch (e) {
    return handleApiError(e, "districts/[id]")
  }
}