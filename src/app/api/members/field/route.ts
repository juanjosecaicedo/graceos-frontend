import {NextResponse} from "next/server";
import {HTTP_STATUS} from "@/lib/http-status";
import {db} from "@/drizzle/db";
import {members} from "@/drizzle/schema";
import {eq, sql} from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select({
      id: members.id,
      fullName: sql`CONCAT(${members.firstName}, ' ', ${members.lastName})`.as('fullName'),
      email: members.email,
      firstName: members.firstName,
      lastName: members.lastName,
      color: members.color
    }).from(members).where(
      eq(members.status, 'activo')
    )
    return NextResponse.json({
      data: result
    }, {
      status: HTTP_STATUS.OK,
    })
  } catch (e) {
    NextResponse.json({
      error: "Error al obtener los miembros",
      details: e instanceof Error ? e.message : "Error desconocido",
    }, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR
    })
  }
}