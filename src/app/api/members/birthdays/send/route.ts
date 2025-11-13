import {NextRequest, NextResponse} from "next/server";
import {requireApiAccess} from "@/lib/permissionManager";
import {HTTP_STATUS, getStatusMessage} from "@/lib/http-status";
import {MemberService} from "@/modules/members/services/memberService";
import {z} from "zod";
import {format} from "date-fns";

const bodySchema = z.object({
  dates: z.array(z.string()).optional().default([]),
  churchIds: z.array(z.number()).optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiAccess(request, "MEMBERS");
  if (!auth.ok) return auth.response;

  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({
        error: "Datos de entrada inválidos",
        details: parsed.error.flatten(),
      }, {
        status: HTTP_STATUS.BAD_REQUEST,
        statusText: getStatusMessage(HTTP_STATUS.BAD_REQUEST)
      });
    }

    let {dates} = parsed.data;
    let {churchIds} = parsed.data;

    if (!dates) {
      dates = [format(new Date(), 'yyyy-MM-dd')]
    }

    // Si no se proveen churchIds explícitos, aplicar el scope por permisos
    if (!churchIds || churchIds.length === 0) {
      const scoped = await (MemberService as any).withChurchScope(request, {});
      if (scoped?.filters?.churchIds?.length) {
        churchIds = scoped.filters.churchIds as number[];
      }
    }

    const result = await MemberService.sendBirthdayEmails(dates, churchIds);

    return NextResponse.json({
      message: "Solicitudes de envío de felicitaciones encoladas",
      ...result,
    }, {
      status: HTTP_STATUS.OK,
      statusText: getStatusMessage(HTTP_STATUS.OK)
    });
  } catch (e) {
    console.error("Error sending birthday emails:", e);
    return NextResponse.json({
      error: "Error al encolar los correos de felicitación",
      details: e instanceof Error ? e.message : "Error desconocido"
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      statusText: getStatusMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    });
  }
}
