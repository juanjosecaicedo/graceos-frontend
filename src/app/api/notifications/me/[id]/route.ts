import { type NextRequest, NextResponse } from "next/server"
import { HTTP_STATUS } from "@/lib/http-status"
import { requireApiAccess } from "@/lib/permissionManager"
import api from "@/lib/api"
import axios from "axios"


export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {

  try {
    const { id } = await params;

    const { data } = await api.get(`/notifications/${id}`);
    return NextResponse.json(data, { status: HTTP_STATUS.OK })

  } catch (error) {

    return NextResponse.json({
      error: "Error al obtener notificación",
      details: error instanceof Error ? error.message : "Error desconocido"
    }, { status: HTTP_STATUS.INTERNAL_SERVER_ERROR })
  }
}

/**
 * PUT /api/notifications/[id]
 * Actualiza una notificación existente
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await params;
    const body = await request.json();

    const { data } = await api.put(`/notifications/${id}`, body);

    return NextResponse.json(data, { status: HTTP_STATUS.OK })

  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAccess(request, "NOTIFICATIONS")
  if (!auth.ok) return auth.response

  try {
    const { id } = await params;

    const { data } = await api.delete(`/notifications/${id}`);
    return NextResponse.json(data, { status: HTTP_STATUS.OK })

  } catch (error) {

    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}