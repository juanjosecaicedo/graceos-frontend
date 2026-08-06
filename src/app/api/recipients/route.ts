import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

const LARAVEL_ROUTE_MAP: Record<string, string> = {
  districts: '/recipients/districts',
  district_coordinators: '/recipients/districts/coordinators',
  members: '/recipients/members',
  churches: '/recipients/churches',
  teams: '/recipients/teams',
  team_leaders: '/recipients/teams/leaders',
  church_leaders: '/recipients/churches/leaders',
  group_leaders: '/recipients/groups/leaders',
  shepherds: '/recipients/shepherds',
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')

  if (!type || !LARAVEL_ROUTE_MAP[type]) {
    return NextResponse.json({ error: 'Tipo de destinatario inválido' }, { status: 400 })
  }

  try {
    const { data } = await api.get(LARAVEL_ROUTE_MAP[type])
    return NextResponse.json(data)
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, { status: error.response?.status ?? 500 })
    }
    return NextResponse.json({ message: 'Error interno' }, { status: 500 })
  }
}
