import {db} from "@/drizzle/db";
import {churches} from "@/drizzle/schema";
import {NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";

export async function GET() {
  try {
    const result = await db.select({
      id: churches.id,
      name: churches.name,
      type: churches.type,
      color: churches.color,
    }).from(churches)

    return NextResponse.json({
      data: result
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    NextResponse.json({
      error: "Error",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}