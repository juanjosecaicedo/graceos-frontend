import { NextRequest, NextResponse } from "next/server";
import { requireApiAccess } from "@/lib/permissionManager";
import { HTTP_STATUS, getStatusMessage } from "@/lib/http-status";
import { MemberService } from "@/modules/members/services/memberService";

function parseMultiParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map(v => v.trim())
    .filter(Boolean);
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);

    // dates puede venir como repetido (?dates=11-12&dates=11-13) o CSV (?dates=11-12,11-13)
    const datesParams = searchParams.getAll("dates");
    let dates: string[] = [];
    if (datesParams.length > 0) {
      dates = datesParams.flatMap(d => parseMultiParam(d));
    } else {
      dates = parseMultiParam(searchParams.get("dates"));
    }

    // churchId(s) opcional
    const churchIdParams = searchParams.getAll("churchId");
    let churchIds: number[] | undefined = undefined;
    if (churchIdParams.length > 0) {
      const list = churchIdParams.flatMap(d => parseMultiParam(d));
      churchIds = list.map(v => Number(v)).filter(n => !Number.isNaN(n));
    }

    // Si no se proveen churchIds explícitos, aplicar el scope por permisos
    if (!churchIds || churchIds.length === 0) {
      const scoped = await (MemberService as any).withChurchScope(request, {});
      if (scoped?.filters?.churchIds?.length) {
        churchIds = scoped.filters.churchIds as number[];
      }
    }

    if (!dates || dates.length === 0) {
      return NextResponse.json({
        error: "Debe proporcionar al menos una fecha en el parámetro 'dates'",
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    const data = await MemberService.getBirthdayMembersByChurch(dates, churchIds);

    return NextResponse.json(data, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    console.error("Error fetching birthday members:", e);
    return NextResponse.json({
      error: "Error al obtener los miembros que cumplen años",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}
